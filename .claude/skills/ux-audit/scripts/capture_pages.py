#!/usr/bin/env python3
"""
Playwright driver for ux-audit. One invocation covers all pages of a single site
(unlike competitor-pipeline-research's walk_pipeline.py, which is one competitor
per invocation across many sites).

For each page: full-page screenshot, heading hierarchy (H1-H6 in DOM order),
images-missing-alt count, and form-fields-missing-label count. This is raw,
objective material only — it does not judge heuristics or severity. An evaluator
agent reads the screenshots + manifest and writes the actual audit findings.

Usage:
  python capture_pages.py --site-slug acme --outdir .tmp/ux-audit/acme \
      --page "Home=https://acme.com" --page "Pricing=https://acme.com/pricing"
"""

import argparse
import json
import re
from pathlib import Path

from playwright.sync_api import Page, TimeoutError as PWTimeoutError, sync_playwright

NAV_TIMEOUT_MS = 20000
MAX_TEXT_CHARS = 2000


def log(msg: str) -> None:
    print(f"[capture_pages] {msg}", flush=True)


def slugify(label: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", label.lower()).strip("-")
    return s or "page"


def extract_heading_hierarchy(page: Page) -> list[dict]:
    headings = []
    try:
        elements = page.locator("h1, h2, h3, h4, h5, h6").all()
    except Exception:
        return headings
    for el in elements[:60]:
        try:
            tag = el.evaluate("e => e.tagName.toLowerCase()")
            text = (el.inner_text(timeout=1000) or "").strip()
        except Exception:
            continue
        if text:
            headings.append({"level": tag, "text": text[:150]})
    return headings


def count_images_missing_alt(page: Page) -> dict:
    try:
        total = page.locator("img").count()
        missing = page.locator("img:not([alt]), img[alt='']").count()
    except Exception:
        return {"total": 0, "missing_alt": 0}
    return {"total": total, "missing_alt": missing}


def count_fields_missing_label(page: Page) -> dict:
    try:
        fields = page.locator(
            "input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea"
        ).all()
    except Exception:
        return {"total": 0, "missing_label": 0}

    total = len(fields)
    missing = 0
    for f in fields[:60]:
        try:
            has_aria = bool(f.get_attribute("aria-label") or f.get_attribute("aria-labelledby"))
            field_id = f.get_attribute("id")
            has_label_for = False
            if field_id:
                has_label_for = f.page.locator(f"label[for='{field_id}']").count() > 0
            has_placeholder_only = bool(f.get_attribute("placeholder")) and not (has_aria or has_label_for)
        except Exception:
            continue
        if not has_aria and not has_label_for:
            missing += 1
    return {"total": total, "missing_label": missing}


def extract_text_excerpt(page: Page, max_chars: int = MAX_TEXT_CHARS) -> str:
    try:
        text = page.locator("body").inner_text(timeout=5000)
    except Exception:
        text = ""
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    return text[:max_chars]


def capture_page(page: Page, label: str, url: str, screenshot_path: Path, timeout_ms: int) -> dict:
    result = {"label": label, "url": url, "screenshot": None, "error": None}
    try:
        page.goto(url, timeout=timeout_ms, wait_until="domcontentloaded")
        try:
            page.wait_for_load_state("networkidle", timeout=5000)
        except PWTimeoutError:
            pass
        page.screenshot(path=str(screenshot_path), full_page=True)
        result["screenshot"] = screenshot_path.as_posix()
        result["title"] = page.title()
        result["heading_hierarchy"] = extract_heading_hierarchy(page)
        result["images"] = count_images_missing_alt(page)
        result["form_fields"] = count_fields_missing_label(page)
        result["text_excerpt"] = extract_text_excerpt(page)
    except Exception as e:
        result["error"] = f"{type(e).__name__}: {e}"
    return result


def parse_page_arg(raw: str) -> tuple[str, str]:
    if "=" not in raw:
        raise argparse.ArgumentTypeError(f"--page must be 'Label=URL', got: {raw}")
    label, url = raw.split("=", 1)
    return label.strip(), url.strip()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site-slug", required=True, help="Filesystem-safe slug for the site being audited")
    parser.add_argument("--outdir", required=True, help="Output dir; screenshots/ and manifest.json go here")
    parser.add_argument(
        "--page", action="append", required=True, dest="pages",
        type=parse_page_arg, help="Repeatable. Format: 'Label=URL', e.g. --page \"Pricing=https://acme.com/pricing\"",
    )
    parser.add_argument("--timeout-ms", type=int, default=NAV_TIMEOUT_MS)
    args = parser.parse_args()

    outdir = Path(args.outdir)
    screenshots_dir = outdir / "screenshots"
    screenshots_dir.mkdir(parents=True, exist_ok=True)

    manifest = {"site_slug": args.site_slug, "pages": []}

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.set_default_timeout(args.timeout_ms)

        for i, (label, url) in enumerate(args.pages, start=1):
            page_slug = slugify(label)
            log(f"[{i}/{len(args.pages)}] {label}: {url}")
            screenshot_path = screenshots_dir / f"{i:02d}-{page_slug}.png"
            result = capture_page(page, label, url, screenshot_path, args.timeout_ms)
            manifest["pages"].append(result)

        browser.close()

    manifest_path = outdir / f"{args.site_slug}-manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    log(f"manifest written to {manifest_path}")
    print(manifest_path.as_posix())


if __name__ == "__main__":
    main()

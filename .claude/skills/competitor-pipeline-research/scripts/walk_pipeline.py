#!/usr/bin/env python3
"""
Playwright driver for competitor-pipeline-research. One invocation per competitor.

Visits a competitor's site and captures a screenshot + extracted text for each of
the 5 pipeline stages (acquisition, onboarding, activation, core_task, pricing) by
following heuristically-matched links (signup, docs/features, pricing) from the
homepage. Writes a JSON manifest of what it found; a walker agent then reads the
screenshots + manifest and writes the actual analysis (summary/friction_notes).

This script only captures raw material — it does not interpret or summarize.

Usage:
  python walk_pipeline.py --name "Notion" --url "https://www.notion.so" \
      --slug notion --outdir .tmp/competitor-pipeline/<industry-slug>
"""

import argparse
import json
import re
from pathlib import Path
from urllib.parse import urljoin, urlparse

from playwright.sync_api import Page, TimeoutError as PWTimeoutError, sync_playwright

NAV_TIMEOUT_MS = 20000
MAX_TEXT_CHARS = 3000

LINK_KEYWORDS = {
    "onboarding": [
        "sign up", "signup", "get started", "start free", "try free",
        "try for free", "create account", "start trial", "free trial", "join free",
    ],
    "activation_or_core": [
        "features", "product", "how it works", "tour", "docs", "documentation",
        "platform", "solutions",
    ],
    "pricing": ["pricing", "plans", "price"],
}

CTA_SELECTOR = "a, button"


def log(msg: str) -> None:
    print(f"[walk_pipeline] {msg}", flush=True)


def same_or_subdomain(base_url: str, candidate_url: str) -> bool:
    base_host = urlparse(base_url).netloc.lower()
    cand_host = urlparse(candidate_url).netloc.lower()
    if not cand_host:
        return True
    return cand_host == base_host or cand_host.endswith("." + base_host.split(".", 1)[-1]) or base_host.endswith(cand_host)


def find_best_link(page: Page, base_url: str, keywords: list[str]) -> str | None:
    """Score every link on the page against keyword list, return best href match."""
    candidates = []
    try:
        elements = page.locator(CTA_SELECTOR).all()
    except Exception:
        return None

    for el in elements:
        try:
            text = (el.inner_text(timeout=1000) or "").strip().lower()
        except Exception:
            text = ""
        href = el.get_attribute("href") or ""
        combined = f"{text} {href.lower()}"
        if not text and not href:
            continue
        for kw in keywords:
            if kw in combined:
                score = len(kw) + (5 if kw in text else 0)
                candidates.append((score, href, text))
                break

    if not candidates:
        return None

    candidates.sort(key=lambda c: c[0], reverse=True)
    for _, href, _ in candidates:
        if not href or href.startswith("#") or href.startswith("mailto:") or href.startswith("tel:"):
            continue
        resolved = urljoin(base_url, href)
        if resolved.startswith("http"):
            return resolved
    return None


def extract_text_excerpt(page: Page, max_chars: int = MAX_TEXT_CHARS) -> str:
    try:
        text = page.locator("body").inner_text(timeout=5000)
    except Exception:
        text = ""
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    return text[:max_chars]


def extract_headline(page: Page) -> str:
    for sel in ["h1", "[class*=hero] h1", "[class*=hero]"]:
        try:
            loc = page.locator(sel).first
            if loc.count() > 0:
                txt = loc.inner_text(timeout=2000).strip()
                if txt:
                    return txt[:300]
        except Exception:
            continue
    return ""


def extract_cta_texts(page: Page, limit: int = 6) -> list[str]:
    texts = []
    try:
        elements = page.locator("a, button").all()[:80]
    except Exception:
        return texts
    seen = set()
    for el in elements:
        try:
            txt = (el.inner_text(timeout=500) or "").strip()
        except Exception:
            continue
        if txt and 2 <= len(txt) <= 40 and txt.lower() not in seen:
            seen.add(txt.lower())
            texts.append(txt)
        if len(texts) >= limit:
            break
    return texts


def extract_pricing_snippets(page: Page, limit: int = 20) -> list[str]:
    snippets = []
    try:
        elements = page.get_by_text(re.compile(r"(\$\s?\d|/\s?(mo|month|year|yr)\b|free\s*forever|contact us|per user|per seat)", re.I)).all()
    except Exception:
        return snippets
    seen = set()
    for el in elements[:100]:
        try:
            txt = (el.inner_text(timeout=500) or "").strip()
        except Exception:
            continue
        txt = re.sub(r"\s+", " ", txt)
        if txt and txt not in seen and len(txt) <= 200:
            seen.add(txt)
            snippets.append(txt)
        if len(snippets) >= limit:
            break
    return snippets


def extract_form_signals(page: Page) -> dict:
    signals = {"field_count": 0, "field_labels": [], "has_password_field": False, "has_card_field": False}
    try:
        inputs = page.locator("input").all()
    except Exception:
        return signals
    signals["field_count"] = len(inputs)
    labels = []
    for inp in inputs[:20]:
        try:
            itype = (inp.get_attribute("type") or "text").lower()
            placeholder = inp.get_attribute("placeholder") or ""
            name = inp.get_attribute("name") or ""
        except Exception:
            continue
        if itype == "password":
            signals["has_password_field"] = True
        if any(k in (name + placeholder).lower() for k in ["card", "cc-number", "cardnumber"]):
            signals["has_card_field"] = True
        label = placeholder or name or itype
        if label:
            labels.append(label)
    signals["field_labels"] = labels
    return signals


def capture_stage(page: Page, url: str, screenshot_path: Path, timeout_ms: int) -> dict:
    result = {"url": url, "screenshot": None, "error": None}
    try:
        page.goto(url, timeout=timeout_ms, wait_until="domcontentloaded")
        try:
            page.wait_for_load_state("networkidle", timeout=5000)
        except PWTimeoutError:
            pass
        page.screenshot(path=str(screenshot_path), full_page=True)
        result["screenshot"] = screenshot_path.as_posix()
    except Exception as e:
        result["error"] = f"{type(e).__name__}: {e}"
    return result


def walk(name: str, url: str, slug: str, outdir: Path, timeout_ms: int) -> dict:
    screenshots_dir = outdir / "screenshots"
    screenshots_dir.mkdir(parents=True, exist_ok=True)

    manifest = {"name": name, "url": url, "slug": slug, "stages": {}}

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        page.set_default_timeout(timeout_ms)

        # --- Stage 1: acquisition (homepage) ---
        log(f"[{slug}] acquisition: {url}")
        stage = capture_stage(page, url, screenshots_dir / f"{slug}-01-acquisition.png", timeout_ms)
        if not stage["error"]:
            stage["title"] = page.title()
            stage["headline"] = extract_headline(page)
            stage["cta_texts"] = extract_cta_texts(page)
            stage["text_excerpt"] = extract_text_excerpt(page)
        manifest["stages"]["acquisition"] = stage

        homepage_ok = not stage["error"]

        # --- Stage 2: onboarding (signup link from homepage) ---
        signup_url = find_best_link(page, url, LINK_KEYWORDS["onboarding"]) if homepage_ok else None
        log(f"[{slug}] onboarding: {signup_url or 'no signup link found'}")
        if signup_url:
            stage = capture_stage(page, signup_url, screenshots_dir / f"{slug}-02-onboarding.png", timeout_ms)
            if not stage["error"]:
                stage["text_excerpt"] = extract_text_excerpt(page)
                stage["form_signals"] = extract_form_signals(page)
        else:
            stage = {"url": None, "screenshot": None, "error": "no signup/get-started link found on homepage"}
        manifest["stages"]["onboarding"] = stage

        # --- Stage 3: activation (features/product/tour link, distinct from pricing) ---
        activation_url = find_best_link(page, url, LINK_KEYWORDS["activation_or_core"]) if homepage_ok else None
        # re-fetch homepage context if we navigated away
        if homepage_ok and page.url != url:
            try:
                page.goto(url, timeout=timeout_ms, wait_until="domcontentloaded")
                activation_url = find_best_link(page, url, LINK_KEYWORDS["activation_or_core"])
            except Exception:
                pass
        log(f"[{slug}] activation: {activation_url or 'no features/docs link found'}")
        if activation_url:
            stage = capture_stage(page, activation_url, screenshots_dir / f"{slug}-03-activation.png", timeout_ms)
            if not stage["error"]:
                stage["text_excerpt"] = extract_text_excerpt(page)
        else:
            stage = {"url": None, "screenshot": None, "error": "no features/product/docs link found; activation is likely behind login"}
        manifest["stages"]["activation"] = stage

        # --- Stage 4: core_task (reuse activation page; note if identical) ---
        if activation_url:
            stage = {
                "url": activation_url,
                "screenshot": manifest["stages"]["activation"].get("screenshot"),
                "text_excerpt": manifest["stages"]["activation"].get("text_excerpt"),
                "error": manifest["stages"]["activation"].get("error"),
                "note": "same page captured for activation; core task workflow is typically behind login and not publicly observable",
            }
        else:
            stage = {"url": None, "screenshot": None, "error": "no public page found depicting core task"}
        manifest["stages"]["core_task"] = stage

        # --- Stage 5: pricing ---
        if homepage_ok:
            try:
                if page.url != url:
                    page.goto(url, timeout=timeout_ms, wait_until="domcontentloaded")
            except Exception:
                pass
        pricing_url = find_best_link(page, url, LINK_KEYWORDS["pricing"]) if homepage_ok else None
        log(f"[{slug}] pricing: {pricing_url or 'no pricing link found'}")
        if pricing_url:
            stage = capture_stage(page, pricing_url, screenshots_dir / f"{slug}-05-pricing.png", timeout_ms)
            if not stage["error"]:
                stage["text_excerpt"] = extract_text_excerpt(page)
                stage["pricing_snippets"] = extract_pricing_snippets(page)
        else:
            stage = {"url": None, "screenshot": None, "error": "no pricing link found"}
        manifest["stages"]["pricing"] = stage

        browser.close()

    return manifest


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--name", required=True, help="Competitor display name")
    parser.add_argument("--url", required=True, help="Competitor homepage URL")
    parser.add_argument("--slug", required=True, help="Filesystem-safe competitor slug")
    parser.add_argument("--outdir", required=True, help="Output dir (industry-slug dir); screenshots/ and manifest go here")
    parser.add_argument("--timeout-ms", type=int, default=NAV_TIMEOUT_MS, help="Per-page navigation timeout in ms")
    args = parser.parse_args()

    outdir = Path(args.outdir)
    outdir.mkdir(parents=True, exist_ok=True)

    manifest = walk(args.name, args.url, args.slug, outdir, args.timeout_ms)

    manifest_path = outdir / f"{args.slug}-capture.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    log(f"[{args.slug}] manifest written to {manifest_path}")
    print(manifest_path.as_posix())


if __name__ == "__main__":
    main()

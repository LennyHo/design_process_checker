---
name: ux-audit
description: Given a live site (and optionally specific pages/flows), performs a Nielsen heuristic-based UX audit — captures screenshots of key pages, extracts heading hierarchy and accessibility signals, and produces a severity-scored issue report per page plus a cross-page summary. Use when the user wants a UX audit, usability review, or heuristic evaluation of a website or product.
argument-hint: <site URL> [specific pages/flows to focus on]
allowed-tools: Read, Grep, Glob, Bash(mkdir:*), Bash(python*), WebFetch, WebSearch, Task
---

# UX Audit

Given a site, capture its key pages and evaluate each against Nielsen's 10 usability heuristics,
producing severity-scored, evidence-based findings. Compile into a single audit report.

See `references/heuristics.md` for the 10 heuristics, the 0–4 severity scale, and the supporting
objective signals (heading hierarchy, alt text, form labels) to factor into judgment.

**Browser automation:** `scripts/capture_pages.py` drives a real Chromium browser (Playwright) in
a single invocation covering every page of the site being audited (unlike
`competitor-pipeline-research`'s `walk_pipeline.py`, which is one process per competitor across
different sites). For each page it captures a full-page screenshot plus heading hierarchy,
images-missing-alt count, and form-fields-missing-label count. It captures raw material only — it
does not judge heuristics or assign severity. Evaluator agents run the script once for all pages,
then read its screenshots and manifest to write the actual findings.

Requires `playwright` (`pip install playwright && python -m playwright install chromium`) —
already set up in this environment.

## Execution Flow

### Step 1: Setup

1. Slugify the site's domain for filenames: lowercase, strip `www.`/protocol, dots/slashes → `-`. Call this `<site-slug>`.
2. Create the output dir: `mkdir -p .tmp/ux-audit/<site-slug>`.

### Step 2: Determine pages to audit

- If the user named specific pages or flows, use those URLs directly.
- Otherwise, `WebFetch` the homepage, identify the main nav links, and pick up to 6–8 distinct,
  meaningful pages (always include the homepage; skip duplicate links, social/legal footer links,
  and external domains unless the user asked for them).

Write the list to `.tmp/ux-audit/<site-slug>/pages.json`:
```json
[
  {"label": "Home", "url": "https://acme.com"},
  {"label": "Pricing", "url": "https://acme.com/pricing"}
]
```

### Step 3: Capture all pages (single script invocation)

```
python .claude/skills/ux-audit/scripts/capture_pages.py \
  --site-slug <site-slug> --outdir .tmp/ux-audit/<site-slug> \
  --page "Home=https://acme.com" --page "Pricing=https://acme.com/pricing" ...
```

One `--page "Label=URL"` per page from Step 2. This writes
`.tmp/ux-audit/<site-slug>/<site-slug>-manifest.json` and screenshots to
`.tmp/ux-audit/<site-slug>/screenshots/`.

### Step 4: Launch parallel evaluator agents

In a **single message**, use the **Task** tool to spawn one agent per page (model: `sonnet`,
subagent_type: `general-purpose`).

**Prompt template** (substitute `<LABEL>`, `<URL>`, `<PAGE-SLUG>`, `<SITE-SLUG>`):
```
You are evaluating the "<LABEL>" page (<URL>) as part of a UX audit.

Read references/heuristics.md (in the ux-audit skill) for the 10 heuristics, the severity
scale, and the supporting signals to weigh.

1. Read .tmp/ux-audit/<SITE-SLUG>/<SITE-SLUG>-manifest.json and find this page's entry
   (matched by url). If "error" is set, note the page was unreachable and stop.

2. Use the Read tool on this page's screenshot to actually see it — don't rely on the
   extracted text/signals alone.

3. Evaluate the page against all 10 heuristics. For each real issue found, write:
   - heuristic (which of the 10, can be more than one)
   - severity (0-4 per the scale)
   - evidence (specific: exact copy, element location, what happens vs. what should)
   - recommendation (a concrete fix)
   Factor in the manifest's heading_hierarchy (H1 count, skipped levels), images.missing_alt,
   and form_fields.missing_label as supporting evidence, not the whole judgment.
   Do not invent issues to pad the list — a clean page with few/no findings is a valid result.

Write findings to .tmp/ux-audit/<SITE-SLUG>/<PAGE-SLUG>-findings.json as:
{
  "label": "<LABEL>",
  "url": "<URL>",
  "issues": [
    {"heuristic": "...", "severity": 0, "evidence": "...", "recommendation": "..."}
  ]
}
```

### Step 5: Compile the audit report

Once all evaluator agents finish, read each `.tmp/ux-audit/<site-slug>/<page-slug>-findings.json`
and compile a single Markdown report at `.tmp/ux-audit/<site-slug>/audit-report.md`:

1. **Executive summary** — total issue count by severity, and the top 3–5 highest-severity issues across the whole site.
2. **Per-page sections** — screenshot reference, an issues table (heuristic, severity, evidence, recommendation), sorted by severity descending.
3. **Cross-page patterns** — issues recurring on multiple pages (these are systemic and usually higher priority than one-off page issues).
4. **Heading hierarchy summary** — a table of pages × (H1 present? levels skipped?) flagging structural problems.

Present the report to the user and point them to the saved file path.

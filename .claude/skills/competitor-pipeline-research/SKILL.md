---
name: competitor-pipeline-research
description: Given an industry or product category, finds 5 leading competitors, walks each one through the standard product pipeline (acquisition → onboarding → activation → core task → pricing) capturing notes and screenshots where possible, and compiles a comparison report. Use when the user wants competitor research for a design/product context.
argument-hint: <industry or product category>
allowed-tools: Read, Grep, Glob, Bash(mkdir:*), Bash(python*), WebSearch, Task
---

# Competitor Pipeline Research

Given an industry, find 5 competitors and walk each through the same 5-stage product pipeline, capturing friction notes and screenshots. Compile into a single comparison report.

See `references/pipeline-stages.md` for what to look for and capture at each of the 5 stages.

**Browser automation:** `scripts/walk_pipeline.py` drives a real Chromium browser (Playwright) against one competitor per invocation. It navigates the homepage, then follows heuristically-matched links (signup, features/docs, pricing) to capture a full-page screenshot plus extracted text/CTA/pricing signals at each reachable stage, writing them to `<slug>-capture.json` and `screenshots/`. It captures raw material only — it does not summarize or judge. Walker agents run the script, then read its screenshots and manifest to write the actual analysis.

Requires `playwright` (`pip install playwright && python -m playwright install chromium`) — already set up in this environment.

## Execution Flow

### Step 1: Setup

1. Slugify the industry for filenames: lowercase, spaces → `-`, strip punctuation. Call this `<industry-slug>`.
2. Create the output dir: `mkdir -p .tmp/competitor-pipeline/<industry-slug>` (relative to the current project's working directory).

### Step 2: Find 5 competitors

Use the **WebSearch** tool with 2-3 queries like:
- `top <industry> tools 2026`
- `best <industry> software comparison`
- `<industry> SaaS leaders`

Pick 5 distinct, well-known products. For each, resolve the canonical homepage URL (not a review site). Skip products you can't find a working homepage for.

Write the list to `.tmp/competitor-pipeline/<industry-slug>/competitors.json`:
```json
[
  {"slug": "notion", "name": "Notion", "url": "https://www.notion.so"},
  ...
]
```

### Step 3: Launch 5 parallel walker agents

In a **single message**, use the **Task** tool to spawn 5 agents (model: `sonnet`, subagent_type: `general-purpose`). Each agent gets one competitor and walks its pipeline.

**Prompt template** (substitute `<NAME>`, `<URL>`, `<SLUG>`, `<INDUSTRY-SLUG>`):
```
You are researching <NAME> (<URL>) for a competitor pipeline comparison report.

Read references/pipeline-stages.md (in the competitor-pipeline-research skill) for what to
capture at each of the 5 stages: acquisition, onboarding, activation, core task, pricing.

1. Run the browser-automation driver to capture raw material:
   python .claude/skills/competitor-pipeline-research/scripts/walk_pipeline.py \
     --name "<NAME>" --url "<URL>" --slug <SLUG> \
     --outdir .tmp/competitor-pipeline/<INDUSTRY-SLUG>
   This writes .tmp/competitor-pipeline/<INDUSTRY-SLUG>/<SLUG>-capture.json and
   screenshots to .tmp/competitor-pipeline/<INDUSTRY-SLUG>/screenshots/.

2. Read the manifest JSON, then use the Read tool on each stage's screenshot (skip
   stages where "error" is set) to actually see the page, not just its extracted text.

3. For each stage, analyze the screenshot + extracted text/CTA/pricing/form signals to write:
   - What the stage looks like / how it's presented
   - Any friction points, notable UX decisions, or differentiators
   - Direct quotes or specific details (pricing tiers, CTA copy, etc.) — no invented facts
   If a stage's "error" field is set (link not found or page unreachable), say so explicitly
   in friction_notes rather than guessing — do not fall back to invented content.

Write your findings to .tmp/competitor-pipeline/<INDUSTRY-SLUG>/<SLUG>.json as:
{
  "name": "<NAME>",
  "url": "<URL>",
  "stages": {
    "acquisition": {"summary": "...", "friction_notes": ["..."]},
    "onboarding": {"summary": "...", "friction_notes": ["..."]},
    "activation": {"summary": "...", "friction_notes": ["..."]},
    "core_task": {"summary": "...", "friction_notes": ["..."]},
    "pricing": {"summary": "...", "friction_notes": ["..."]}
  }
}
```

### Step 4: Compile the comparison report

Once all 5 walker agents finish, read each `.tmp/competitor-pipeline/<industry-slug>/<slug>.json` and compile a single Markdown report at `.tmp/competitor-pipeline/<industry-slug>/comparison-report.md`:

1. A summary table: rows = competitors, columns = the 5 stages, cells = one-line takeaway per stage.
2. A section per stage with all 5 competitors' summaries and friction notes side by side, so patterns and outliers are visible.
3. A closing "Notable differentiators" and "Common friction points" section synthesizing cross-competitor patterns.

Present the report to the user and point them to the saved file path.

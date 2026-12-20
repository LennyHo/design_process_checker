# Nielsen's 10 Usability Heuristics

Use these as the evaluation framework for every page. For each issue found, tag it with the
heuristic it violates, describe the specific evidence (not a vague impression), and rate severity.

1. **Visibility of system status** — Does the interface keep users informed via timely, appropriate feedback (loading states, confirmations, progress indicators)?
2. **Match between system and the real world** — Does it speak the user's language (plain terms, familiar conventions) rather than internal jargon? Does content follow real-world conventions (logical order, expected icon meanings)?
3. **User control and freedom** — Can users undo/redo, exit a flow, or back out of an unwanted state easily? Are there clearly marked "emergency exits"?
4. **Consistency and standards** — Do words, icons, and actions mean the same thing throughout? Does the interface follow platform/industry conventions users already expect?
5. **Error prevention** — Does the design prevent problems before they occur (confirmation for destructive actions, constraints on invalid input, good defaults)?
6. **Recognition rather than recall** — Are options, actions, and information visible or easily retrievable, minimizing what the user must remember from screen to screen?
7. **Flexibility and efficiency of use** — Are there accelerators (shortcuts, saved preferences, bulk actions) for experienced users, without cluttering the experience for novices?
8. **Aesthetic and minimalist design** — Does every element earn its place, or is there visual/informational noise competing with what actually matters on the page?
9. **Help users recognize, diagnose, and recover from errors** — Are error messages in plain language, precise about the problem, and constructive about the fix (not error codes or vague "Something went wrong")?
10. **Help and documentation** — If the task needs it, is help easy to find, searchable, focused on the user's task, and not overwhelming?

## Severity scale

Rate each issue 0–4 (Nielsen Norman Group scale):

| Score | Meaning |
|---|---|
| 0 | Not a usability problem |
| 1 | Cosmetic problem — fix only if extra time is available |
| 2 | Minor usability problem — fixing has low priority |
| 3 | Major usability problem — important to fix, should be given high priority |
| 4 | Usability catastrophe — imperative to fix before the product can ship |

## Supporting signals to check per page

These are objective, script-extracted signals that inform (but don't replace) heuristic judgment:

- **Heading hierarchy** — Does the page have exactly one H1? Do heading levels descend without skipping (H2 → H3, not H2 → H4)? Skipped/misused levels usually indicate heuristic #4 (consistency) or accessibility issues.
- **Images missing alt text** — Relevant to #9/#10 and general accessibility; flag the count, don't need to enumerate every image.
- **Form fields missing labels** — Relevant to #1 (status), #5 (error prevention), and #9 (error recovery) — unlabeled fields make error messages hard to act on.

## Writing findings

For each page, record issues as:
- **Heuristic** — which of the 10 it violates (can be more than one)
- **Severity** — 0–4 per the scale above
- **Evidence** — specific, concrete: exact copy, element location, what happens vs. what should happen
- **Recommendation** — a concrete fix, not just "improve this"

Prefer fewer, well-evidenced issues over a long list of vague complaints. If a page has no notable issues at a given severity, say so rather than inventing filler findings.

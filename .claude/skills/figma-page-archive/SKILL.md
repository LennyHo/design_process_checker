---
name: figma-page-archive
description: Guides the designer through archiving a Figma page without losing its history. Save a named version of the file, delete the old page, and add a changelog entry that links to that version. Use when a Figma file has too many explorations, old pages or superseded screens, when a design has shipped and the page should be retired, when the designer asks how to archive in Figma, or when setting up a changelog on a file's cover page.
---

# Figma page archive

Keep the working file small. Keep the history reachable. You guide and check. The designer clicks in Figma.

## The idea
Figma pages pile up (explorations, old versions, shipped work) and the file gets hard to navigate. Instead of moving pages to an "Archived" file or leaving them in place:

1. Save a **named version** of the file while the page still exists.
2. **Delete the page** from the working file.
3. Add a **changelog entry** on the cover page that links to the saved version.

Anyone with the file can open the changelog and jump straight to the archived state.

## Before archiving
Ask the designer to confirm each one. Do not archive until all are true.
- The replacement design is finished and approved. Do not archive the only copy of what is live.
- The page is not the reference for an open Jira ticket or a handover that is still in progress.
- Nothing on the page is a component or style that other pages or files use. If so, move it first.
- It is clear what the page is: name, what replaced it, and why it is retired.

## Steps
1. **Save the version.** In Figma: Version history → Save a new version. Use a name that says what is being archived:
   `Archive: <page name> – v<number>` (add the ticket key if there is one, for example `RPLP-123`). Add a short description of what the page contained and what replaced it.
2. **Copy the link to that version.** Open the saved version in version history and copy its link. Open the link once to check it shows the archived page.
3. **Add the changelog entry** (see format below) and attach the link to the "View archive" text.
4. **Delete the page.** Only after steps 1 to 3 are done and the link works.
5. **Check.** Click "View archive" from the cover page. It should open the file at the saved state with the old page present.

## Changelog format
Keep one frame on the cover page, newest entry on top. Each entry:

```
v1.0.1                    Released May 17, 2021
<one or two lines on what changed>
                          View archive  (linked to the saved version)
```

- Version number, release or archive date, short summary of what changed.
- Link text is "View archive", attached to the saved version link.
- Entries for versions that have no archive carry no link.
- Optional: the Jira key next to the version, so the entry ties back to the ticket.

## Rules
- Never delete a page before the version is saved and its link is tested.
- Saved versions can be lost if the file's version history is cleared or access changes. If the history matters long term, tell the designer to also keep a copy of the page in a separate archive file.
- The live app and component library are the source of truth. The archive records what Figma used to say. It does not override what is live.
- Changes to shared components still need the Tech Lead. Archiving does not replace that review.

## Open points (to confirm with the designer)
- Where the team wants the changelog frame to live (cover page of each file, or one file for all).
- Naming convention for versions across RealInsight and RealAgent Listings.
- Whether Figma's tools can save the version and return its link automatically. Until confirmed, these two steps are manual.

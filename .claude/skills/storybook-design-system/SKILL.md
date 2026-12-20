---
name: storybook-design-system
description: Checks whether a component matches across the live product, Storybook and Figma, and documents it in Storybook as Spec check pages with screenshots, measured values and differences. Use when setting up a design system Storybook, adding or checking a component, comparing a build with the live site or with Figma, checking mobile width or states such as hover, focus, loading, empty and error, or preparing evidence for a Tech Lead.
---

# Storybook design system check

Prove, with pictures and measured values, whether a component is the same on the live product, in Storybook and in Figma. The reader is a Tech Lead. The designer decides and you measure.

## Before the first component

Find these out from the project. Ask, in one message, only for what you can't find.

1. **The live product**: its address, and which screens you may open. Never scrape pages behind a login without the company's permission.
2. **The component library**: the real one, its repository, its framework and version. Use its components. Don't rebuild them.
3. **The design tokens**: where they are in code.
4. **Figma**: the file, and who publishes the library.
5. **Where files may go**: whether the company allows this tool on its code and screens, and where Storybook may be published. Until that is answered, keep everything on this computer.

Read Storybook's own instructions too, if the version has them: `npx storybook skills component-docs`, `write-stories`, `test-stories` and `ui-review`. Where the company's process or coding rules differ from this skill, follow the company's.

## Look things up in Storybook

Use the Storybook MCP tools if they are connected. If not, run `npx storybook tools <command>` in the project's folder. Add `--help` to see what a command needs.

| When | MCP tool | Command |
|---|---|---|
| Before building: does it already exist? | `docs-list`, then `docs-show` | `docs list`, `docs show --id <id>` |
| Listing states: which stories exist? | `docs-show`, `docs-show-story` | `docs show-story --storyId <id>` |
| After a change: what else is affected? | `stories-changed`, `stories-find-by-component` | `stories changed`, `stories find-by-component` |
| After a change: do the stories still open? | `test-run`, if story tests are set up | `test run` |
| Showing the designer | `stories-preview`, `review-create`. Storybook must be running | `stories preview`, `review create` |

Take IDs only from the list. These tools show what is in Storybook. They don't measure anything, and a passing test doesn't mean it matches the live product: steps 2 to 4 below do that. Never install anything without asking.

## Rules

- **Which source wins**: live product first, then the component library, then docs, then Figma. If the company names another order, use that. For new work that isn't live yet, the approved design is what the build is checked against.
- **One direction**: live product, then Storybook, then the designer's approval (and the Tech Lead's, if the company asks for it), then Figma. Don't build in Figma before the approval. Only the designer publishes the library.
- **Never change live code.** Copy it exactly as the browser gives it, then explain it: what the unit or name means and the final value, for example `0.5rem` is 8px.
- **Never guess a match.** If it isn't clear which live component is meant, ask the designer.
- **Never invent.** Write "Not found on the live site", "Not built yet" or "Not checked".
- **Missing tokens come first.** Add the variable or style, then use it. An odd value gets its own named token.
- **If the library can't do it through its props, say so** before building it.
- **No tokens, passwords or customer data** in files, pictures or stories. Use made-up content for private data.

## Check one component

1. **List its states** on the live product, and mark each one covered, doesn't apply, or ask the Tech Lead:
   default and variants, hover, focus, active, selected, disabled, loading, empty, error, success, locked, long or missing content, mobile width.
2. **Measure the live one** in the browser at a fixed window size. For every part: position, size, font, weight, line height, colour, fill, border, radius, padding, gap, shadow and opacity.
   Find parts by their text, not by class, so the same script works on the live site and in Storybook.
3. **Write one story per state**, with the same content as the live one, so text lengths can be compared.
4. **Measure the story with the same script** and compare value by value. Allow 1px for position and size. Everything else must be equal.
5. **Fix Storybook** where it differs, then measure again. If only the content is newer on the live site, say so and don't count it as a design fault.
6. **Mobile**: use the browser's mobile size, and give the story the width the component has on the live page at that size. Always write the width you used, such as 375px: "mobile" covers many iPhones and Androids. List other widths and real devices under Not checked.
7. **Loading and error**: delay or fail the data requests in your own browser only. Never do anything that affects the live service.
8. **After the approval**, build it in Figma with auto layout, variables, text styles and clear layer names. Read the values back from Figma and compare them in the same way.

Text can be a few pixels wider or narrower in Figma than in a browser, even with the same font. Report it as a font difference. Don't adjust the text to hide it.

## The pages

One **Spec check overview** for all components, one for each component, and one **Spec check: state** page for each state when a component has several.

| Section | What it shows |
|---|---|
| Status | Desktop and mobile separately, each with its width. For each pair of sources: match or differs, and how many values, such as 179 of 182 |
| Differences | Each one with its values, why it differs, and a link to its part below |
| Where it is on the live site | One small picture of the page with the component marked |
| Every value | For each part: where it is, the browser's inspect panel for live and for Storybook, Figma Dev Mode, then the values |
| Mobile and other states | Live and Storybook next to each other, at the same size |
| Not checked | Everything nobody has looked at yet |

- Pictures first, then a short explanation. A sentence never replaces a picture.
- Use real screenshots of both sides, small, in tables. Clicking opens the full size.
- Mark the part with a box on the whole-component picture. No box on close-ups.
- "Differs" is red. "Not built yet" and "Not checked" are grey.
- Say under every picture or code block which side it comes from.
- Keep long code closed until it is clicked.
- Take totals from the saved measurements. Don't type them by hand.
- Write in plain words, and explain a technical term the first time.

## Pictures from all three places

Every part needs a picture from the live product, from Storybook and from Figma Dev Mode.

1. **Live product and Storybook**: use one script for both, so a difference comes from the design and not from the script.
2. **Figma**: use the browser where the designer is already signed in. Don't ask for a second login. If Figma does ask for one, stop and let the designer sign in. Select the layer, then photograph the whole Dev Mode panel, not only the design. Only select layers: change nothing in the file.
3. **Look at each Figma picture**: is it the right layer, and is the whole panel in it?

If the project has `check/figma-pictures.mjs`:
- `node check/figma-pictures.mjs` lists the missing pictures of all three.
- `node check/figma-pictures.mjs take` prints each step for the missing Figma ones, and `save` puts a picture in the right place.
- A new component: add its layers to `check/figma-layers.mjs` first.

Without that script, make the same list yourself. Not in Figma yet? Write "Not built yet".

## Final, Drafts and Archive in Figma

Use this when the designer wants to start a draft, make a design final or keep an old version. If the project has `check/figma-versions.mjs`, run it without arguments to see the commands. It prints code: run that code with the Figma MCP (`use_figma`), after loading the `figma-use` skill.

- Run `list` first. Before `final`, save a version of the file, so it can be restored.
- Never fill in `approved=` or `why=` yourself. Ask the designer. In a practice round, write "Practice, no sign-off needed".
- Main components stay on their own page. Only frames that use them go into Drafts and Final.
- On a team file, follow the team's own structure. Ask the designer whether the Tech Lead agreed before running `setup`.
- Look at the result, and give the designer the link.

## Before saying it's done

- Check that no picture is missing from the live product, Storybook or Figma. This is easy to forget for Figma.
- Open every page you changed and look at it. A type check doesn't read `.mdx` files.
- No broken pictures or links, and the page doesn't scroll sideways.
- Run the measurements again after the last change.
- Tell the designer: what matches, what differs and why, what wasn't checked, and the one decision you need from them.

Commit, push, publish or send something only when the designer asks for it.

## Problems we have met

- In `.mdx`, a comment right after an empty line is read as text and can break every page that imports the file. Put the comment directly under the line before it.
- Pictures taken in a hidden or background tab can be blank. Use a separate browser window for each one, and look at the picture.
- A new browser can need several seconds to load Storybook. Wait until the component is there, not for a fixed time.
- Move the mouse away before taking a picture, unless the picture is about hover.

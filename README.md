# Vue design system checker

A practice project for checking that a component looks the same on the live site, in Storybook and in Figma. Built with Vue and Nuxt UI.

> **Practice only.** This is not REA's own design system. Nothing here has been reviewed or approved by REA. The principles and process below are a personal summary of an internal guide, so keep this repository private.

## Principles

- Put usability and clarity before decoration.
- Check the component library before designing anything new, and reuse what exists.
- If two options give the same result, prefer the one with more reuse and less custom work, as long as the experience stays good.
- Design for small screens from the start. Don't just shrink the desktop layout.
- Use realistic content and edge cases.
- Show work early, and explain the reason behind each decision.
- Keep drafts, final designs and old versions apart in Figma.
- Check AI suggestions against the real product, the design system and the technical limits.

## Set it up on another laptop

On a work laptop, ask first whether you may use a personal GitHub account and install these programs.

**1. Install two programs**

- [Git](https://git-scm.com/downloads)
- [Node.js](https://nodejs.org), version 22.12 or newer

**2. Check that they work.** Open a terminal and run both lines. Each one should show a version number.

```
git --version
node --version
```

**3. Download the project.** The repository is private, so GitHub asks you to log in.

```
git clone https://github.com/LennyHo/Vue_design_system_checker.git
```

**4. Go into the folder and install what it needs**

```
cd Vue_design_system_checker
npm install
```

**5. Start Storybook**

```
npm run storybook
```

Open http://localhost:6007 and begin with **Start here**. Keep the terminal open while you use it. Press Ctrl + C to stop.

**6. Use the Claude skills (optional).** Open the same folder in Claude, start a new session and type `/component-checklist`. If Claude asks about the **storybook** server, allow it. It works while Storybook is running.

**Later, to get the newest version**

```
git pull
npm install
```

| Problem | Try this |
|---|---|
| "Repository not found" | Log in to the GitHub account that has access |
| `git` or `npm` is not recognised | Install it, then close and reopen the terminal |
| Port 6007 is already in use | Storybook may already be open. Look for its other terminal |

The measuring scripts (`npm run check`) only work on the original laptop. The saved results still show in Storybook.

To see if a screenshot is missing from the live site, Storybook or Figma, run `node check/figma-pictures.mjs`. This works on any laptop. To take the missing Figma ones, ask Claude: "Take the missing Figma pictures". It uses the Chrome where you are signed in to Figma.

### Keep Figma tidy: Final, Drafts and Archive

Ask Claude in plain words. It runs `check/figma-versions.mjs` through the Figma MCP.

| Say | What happens |
|---|---|
| "Set up Final, Drafts and Archive" | Adds the three pages to the Figma file |
| "Start a draft of this" and a link to the frame | Copies the frame to Drafts. The original stays |
| "Start a new draft of [name]" | Starts the next version from the final one |
| "Make [name] final" | Moves the draft to Final. The old version goes to Archive with a before and after |

Claude asks who approved it, and why it replaces the old one. On a team file, ask the Tech Lead before adding pages.

## What's inside

| Where | What it is |
|---|---|
| [src](src) | The components, their stories and their documentation pages |
| [src/ComponentTemplate.mdx](src/ComponentTemplate.mdx) | An empty template of the eight phases, to copy for a new component |
| [src/LaunchCard.spec-phases.mdx](src/LaunchCard.spec-phases.mdx) | The template filled in for LaunchCard, as a practice round |
| [check](check) | The measurements and scripts behind the Spec check pages |
| [.claude/skills](.claude/skills) | Three Claude skills. See Skills below |

### Skills

**In this repository.** Open this folder in Claude and type the name.

| When | Skill | What you give it | What you get |
|---|---|---|---|
| 1. A ticket, for something new or a change, phases 1 to 4 | `/ticket-to-proposal` | The ticket, and screenshots if you have them | A rough proposal with options and questions, ready for the Tech Lead. [See an example](.claude/skills/ticket-to-proposal/example-proposal.md) |
| 2. Designing the component, phases 5 to 8 | `/component-checklist` | The component and the agreed direction | A checked list of types, states, interactions and what is missing |
| 3. Comparing versions, any time | `/storybook-design-system` | The component on the live site, in Storybook or in Figma | The differences, with proof |

**From Storybook itself.** They come with `npm install`. Claude reads them when needed, with `npx storybook skills <name>`.

| Skill | Use it to |
|---|---|
| `component-docs` | Look up existing components and their settings |
| `write-stories` | Add a missing version or state of a component |
| `ui-review` | Show a component and its states together |
| `test-stories` | Run the story tests: every story must open without errors. Or run `npm test` yourself. Needs Google Chrome |

The Storybook MCP lets Claude look up components directly. It is set up in `.mcp.json` and works while Storybook is running. [Storybook's guide](https://storybook.js.org/docs/ai/reference/mcp-server)

All three skills in this repository use these tools. If the MCP isn't connected, they run the same lookups as commands.

| MCP tool | What it does |
|---|---|
| `docs-list` | Lists every component and page |
| `docs-show` | Shows one component's settings and examples |
| `docs-show-story` | Shows one story in detail |
| `stories-changed` | Finds the stories that your changes affect |
| `stories-find-by-component` | Finds the stories that use a component |
| `stories-preview` | Gives a direct link to a story |
| `review-create` | Shows chosen stories together on one page |
| `test-run` | Runs the story tests |

## Source of truth

Figma may be behind the real product, because some recent design decisions exist only in the live application and its code. So don't start with Figma. When you review or update a design, check in this order:

| Order | Source | Use it for |
|---|---|---|
| 1 | The live application and its code | What people see and use today |
| 2 | The component library and design system | The matching component, its variants and values |
| 3 | Product docs and changelogs | What a screen is meant to do, and what changed |
| 4 | Figma | History and earlier decisions. Don't assume it is up to date |

**When two sources disagree,** the higher one wins. Then bring Figma in line with what is live.

**The exception is a new build.** Compare it with the **approved Figma design**, because the live application may still show the old version.

## From jira to production
| Phase | Who | What to do |
|---|---|---|
| 1. Ticket assignment and briefing | Product Manager, Tech Lead, Designer | Read the ticket, understand the outcome, and ask about anything unclear before starting |
| 2. Requirement analysis and discovery | Designer, Tech Lead | Study how it works today. Find dependencies, edge cases and effects on other products |
| 3. Initial concepts and user flow | Designer, Tech Lead | Make a rough proposal: journey, structure, main interactions, alternatives and what is reused |
| 4. Tech Lead design review | Designer, Tech Lead | Check functionality, feasibility, consistency and complexity. Revise until it's agreed |
| 5. Final UI design and approval | Designer, Tech Lead | Finish every screen, interaction, state, piece of content and component |
| 6. Development handover | Designer, Tech Lead, Developers | Share the final Figma link, tidy pages, Dev Mode access and notes. Stay available for questions |
| 7. Implementation review and QA | Designer, Tech Lead, Developers, QA | Compare the build with the approved design. Write down differences and share them |
| 8. Final validation and release | Tech Lead, Designer, QA, Product Manager when needed | Check it again in the test environment. After release, update the docs, changelog and Figma |

A design isn't ready just because the screens are drawn. Behaviour and edge cases count too.

### What the final design covers

- **Screens:** every required screen, desktop and mobile, breakpoints, navigation
- **Interactions:** buttons, links, dropdowns, tabs, modals, forms, search, sorting, filtering, pagination, expand and collapse, confirmations
- **States:** default, hover, focus, active, selected, disabled, loading, empty, error, success, locked
- **Content:** labels, placeholders, helper text, error messages, long and missing values, different amounts of data, formats for each country
- **Components:** what is reused, what is new, and the variants

## Who decides?

| Question | Who |
|---|---|
| User flow, components, consistency, feasibility, design review | Tech Lead |
| Requirements, business rules, priorities, scope | Product Manager |

**The Tech Lead must review:** new features and journeys, big changes to existing features, new components or variants, shared components, changes to several products, complex interactions or technical dependencies, backend work, and responsive behaviour that needs new code.

**Lighter review:** small visual changes that follow an approved pattern. They should still be visible in the ticket and in Figma.


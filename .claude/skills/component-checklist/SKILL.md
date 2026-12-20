---
name: component-checklist
description: Works through a component design with the designer, one step at a time, from "do we need this?" to checking the finished build and tidying up after release. Covers reuse, consistency, content types, UI states, interactions, interface text, screen sizes, dependencies, handover notes, build review and release. Use when the designer starts, reviews or finishes a component, asks which states or types it needs, asks what is missing before a design review, compares a build with the approved design, or has just released something and needs to update the docs, changelog and Figma.
---

# Component checklist

Go through one component together with the designer. You ask and check. The designer decides and designs.

## Where this fits
1. Ticket and first ideas: use `ticket-to-proposal` if it is installed.
2. **Component design: this skill.**
3. Comparing the live site, the code and Figma: use `storybook-design-system` if it is installed.

## Rules
- One step at a time. Ask at most three short questions, then wait for the answer.
- Let the designer answer first. Then say what is right, what is missing and why.
- Never tick an item yourself unless you have seen proof: a screenshot, a link, a measurement or the designer's own answer.
- Every item ends as one of these: **Done**, **To do**, **Doesn't apply** (with the reason) or **Ask** (with who to ask).
- Never invent business rules, component names, screen widths or states. Not known means **Ask**.
- Use the right reference:
  - **Looking at what exists today:** live product, component library, documentation and changelogs, then Figma.
  - **Building or checking an approved change:** the approved Figma design. The live product may still show the old version.
- [H] Your own suggestions are drafts (section 12). Check them against the live product, the design system and the technical limits. Don't suggest extra components, variants or complexity.
- Do not build or change anything in Figma or code unless the designer asks.
- Company material stays in accounts and folders the company allows.
- Plain words and short sentences.

## Two kinds of items
- **[H]** The team's UI handover asks for it, where it applies. The phase or section is given where it helps.
- **[+]** Extra guidance or an example. Useful, but nobody requires it. Skip it freely.

Never present a **[+]** item to the designer or the Tech Lead as a requirement.

## Who to ask
[H] From sections 4.5 and 6:

| Question about | Ask |
|---|---|
| User flow, UI behaviour, components, design system, consistency, feasibility, design review | Tech Lead |
| How something is built | Tech Lead, or the developer working on it |
| Requirements, business rules, priorities, scope | Product Manager |
| Direction of a new feature | Tech Lead first, then the Product Manager if the business side needs confirming |
| Both technical and business | Both, and they agree before work goes on |

## Match the size of the change

| Change | Steps | Review on real work (handover, section 6) |
|---|---|---|
| **Small:** a minor visual change that follows an approved pattern | 2, and only the parts of the others it touches. Steps 9 and 10 once it is built | Lighter review. The Tech Lead can still see it in the ticket and Figma |
| **Larger:** a new component or variant, a shared component, a new flow, or a complex interaction | All | The Tech Lead must review it |

Not sure which one? Treat it as larger, or ask.

**Practice round:** write "Practice, no sign-off needed" for reviews and approvals. Don't mark them Done. On real work, the handover's reviews apply again.

## Look it up before you ask
**1. The company's own component library comes first [H]** (sections 3.2 and 8). At REA it is in each product's back office: **Back Office, Docs, Components**. It needs the designer's own login, so ask them to open it and share what they see. Never ask for a password. Not possible yet? Write **Not checked**, and don't call a component new.

**2. Then Storybook [+]**, if the project has one. Don't ask what Storybook can already answer. A practice Storybook never replaces the company's library.

Use the Storybook MCP tools if they are connected. If not, run the same tool in the project's folder:

| To find | MCP tool | Command |
|---|---|---|
| Components that already exist | `docs-list` | `npx storybook tools docs list` |
| A component's settings and first stories | `docs-show` | `npx storybook tools docs show --id <id>` |
| One story in detail | `docs-show-story` | `npx storybook tools docs show-story --storyId <id>` |
| Stories that changed | `stories-changed` | `npx storybook tools stories changed` |
| Stories that use a component file | `stories-find-by-component` | `npx storybook tools stories find-by-component` |
| A direct link to a story | `stories-preview` | `npx storybook tools stories preview` |
| A page that shows chosen stories together | `review-create` | `npx storybook tools review create` |
| Whether the stories open without errors | `test-run`, only if story tests are set up | `npx storybook tools test run` |

`stories preview` and `review create` need Storybook to be running. Add `--help` to a command to see what it needs.

| Step | What to look up |
|---|---|
| 1. Reuse | The list. Open anything with a similar name or purpose before calling a component new |
| 2. Consistent | Settings and names of similar components. Check the live product first: see step 2 |
| 3 and 4. Content and states | Which stories exist. Then ask about the ones that are missing |
| 8. Handover | The component's own page and stories, as links |

**Storybook's own skills.** Read the one that fits before doing that work, with `npx storybook skills <name>`. Add `--mcp` when the MCP is connected.

| Skill | Use it |
|---|---|
| `component-docs` | Step 1 and 2: look up components and their settings |
| `write-stories` | Steps 3 and 4: only if the designer asks for a missing story to be built |
| `test-stories` | Step 8 or 9: only if the project has story tests set up |
| `ui-review` | Step 8 or 9: the designer wants to see the component or its states |

- Take IDs only from the list. Never guess one.
- Say what you found in plain words. Don't show the designer code unless they ask.
- A passing test means the story works in Storybook. It doesn't check that it looks right.
- A story proves that something exists in Storybook. It doesn't prove that it matches the live product or Figma, or that anyone approved it.
- A missing story means "not in Storybook". It may still exist in the live product or another library.
- No Storybook, or a tool fails? Say so, and ask the designer for a link or a screenshot.
- Never install the MCP or any package without asking first.

## Start
Look up what you can, then ask for what is still missing:
- Which component, and for which product?
- What does the ticket ask for? Text or screenshot.
- Is there a live version or a library version to look at?
- Is this a practice round or real work? A small or a larger change?
- Are we designing, or checking a finished build? For a finished build, go to step 9. Already in the test environment or released? Go to step 10.

If the goal is unclear, stop. Write the question for the Tech Lead or Product Manager first.

## Step 1: Do we need it?
- [ ] [H] Looked in the company's component library, including its variants and options
- [ ] [H] Compared the main products: is the component shared, or built differently in each? (3.2)
- [ ] [H] Reused an existing component, or wrote down why that doesn't work
- [ ] [H] If a shared component changes: discussed it with the Tech Lead, and every affected product is named in the ticket (7.4)
- [ ] [H] If the page still uses older components: replaced them with design system ones where appropriate (8)

**Technical considerations and dependencies**

Start these here, before any detailed design. Update them as you learn more.

[H] Ask these before the final design (Phase 4), and write down the answers for the handover (Phase 6). The Tech Lead answers them, not you:
- [ ] Can it be built with what exists today?
- [ ] Does it need new functionality or backend changes?
- [ ] Does it depend on something else, or affect other pages or products?
- [ ] Is there a simpler way to get the same result?

[+] For each dependency, note what it is, who owns it and its status:
- **Ready:** it exists and works
- **Mocked:** the design or build uses made-up data for now
- **Blocked:** work can't continue until it is solved

These three words are a suggestion. Use the team's own words if it has them.

**Show the direction early**

[H] For a larger change, the Tech Lead reviews the direction **before** the detailed design (Phases 3 and 4). A rough version is enough. It shows:
- [ ] The result it should reach, and the user's path
- [ ] The main interactions, and what comes first on the screen
- [ ] What is reused and what is new
- [ ] Another option, where it makes sense. If two reach the same result, prefer the one with more reuse and less custom work, as long as it is still good to use

Update it with the feedback until the direction is agreed. Then start step 2. Practice round: write "Practice, no sign-off needed" and carry on.

## Step 2: Is it consistent?
**Check in this order [H].** Don't start with Figma: it may be behind the real product.

1. **Live product and its current code.** Open the live screen first. Find the same element, or the closest similar one. Use production or staging for this. Use dev only to look at unreleased work, and never bring Figma in line with dev (3.1).
2. **Component library and design system.** Find the matching component, variant and values. The company's own Storybook, if it has one, belongs here.
3. **Product documentation and changelogs.** Look for a reason, or a recent change. RealInsight and RealAgent Listings: **Back Office, Docs**. REA website and PropSage: in their code repositories (3.3).
4. **Figma.** Useful for history and earlier decisions. Not proof of what is current.

The live product and the component library are the source of truth for what exists today.

- [+] Note what each source shows, with a link or screenshot. Not checked? Write **Not checked**.
- [+] Sources disagree? Write down the difference. For what exists today, use the highest one in the list.
- [+] Live and the library disagree? Ask the Tech Lead whether it is intended or a mistake.
- [H] Figma is behind? Bring it in line with what is live.
- [+] A practice or sample Storybook is a copy. It never outranks the live product.
- [H] Checking an approved change or a new build is different: use the approved Figma design (step 9).

**What to compare [H].** Only the rows that apply:

| Element | Compare |
|---|---|
| Typography | Font, size, weight, hierarchy |
| Spacing | Margins, padding, gaps, alignment |
| Colours | Primary, secondary and meaning colours |
| Icons | Library, size, position |
| Buttons | Variants, size, hierarchy, placement |
| Forms | Inputs, labels, validation, feedback |
| Tables | Density, alignment, sorting, pagination |
| Cards | Padding, borders, corners, order of content |
| Badges | Meaning, colours, use |
| Modals | Size, position, interactions |
| Empty states | Message and layout |
| Feedback | Loading, success, error |

**Then tick:**
- [ ] [H] Type, spacing, colours, icons and corners use design system values
- [ ] [H] Looks and behaves like similar parts of the product
- [ ] [H] Variants and properties have clear names that match the library
- [ ] [H] The most important information stands out first (7.1)
- [ ] [H] Nothing is repeated, and nothing is there only for decoration (7.1)

## Step 3: Which types of content?
A type changes the **information** in the component. Ask: "What can the data do here?"
- [ ] [H] Normal
- [ ] [H] Long text, and missing values
- [ ] [H] Very little data, and a lot of data
- [ ] [H] Differences by country: currency, numbers, dates

## Step 4: Which states?
A state changes because of what the **user does** or what the **system is doing**. This list is [H], Phase 5. Not every state applies to every component.
- [ ] Default
- [ ] Hover
- [ ] Keyboard focus
- [ ] Active
- [ ] Selected
- [ ] Disabled
- [ ] Loading
- [ ] Empty
- [ ] Error
- [ ] Success
- [ ] Locked, or no permission

[+] For each one, also ask: does it belong to this component, or to the section around it? Loading, empty and error often replace a whole list, not one card.

[+] Types and states do not need every combination. Show a state once. Add another only where it looks different.

## Step 5: What happens when people use it?
[H] Describe the interactions this component has (Phase 5). Skip the kinds it doesn't have:
- Buttons and links
- Dropdowns, tabs and modals
- Forms and validation
- Search, sorting, filtering and pagination
- Expand and collapse
- Confirmation and feedback

[+] Write one row for each interaction that isn't obvious:

| Action | Result | Edge case |
|---|---|---|
| Example: choose a filter | The list shows only matching items | Nothing matches: show the empty state |
| Example: clear the filter | The full list comes back | No filter is set: "Clear" is hidden or disabled |

The rows above only show the format. Never copy them into a design as rules. If a result isn't known, write **Ask**.

## Step 6: Is the text right?
[H] Check the text this component has (Phase 5):
- [ ] Labels say what the field or button is for
- [ ] Placeholders
- [ ] Helper text
- [ ] Error and validation messages

[+] Good practice:
- A placeholder is an example, not a replacement for the label. It disappears when people type.
- An error says what went wrong and how to fix it.
- The same thing has the same name everywhere.
- Use the final text, or mark it clearly as a placeholder.

## Step 7: Which screens?
[H] What each product needs (sections 7.3 and 10). The handover gives no widths, so **Ask**:

| Product | Required views | Pay attention to |
|---|---|---|
| RealInsight | Desktop. Mobile was added recently | Easy to read. Consistent tables, charts, filters and maps. Large amounts of data. Country formats |
| RealAgent Listings | Desktop, mobile, iPhone Duo | Mobile first. Simple browsing. Consistent cards, images and reels. Home seekers and agents need different things |
| RealAgent App | Mobile, iPhone Duo | Mobile app habits and limits. Different device sizes |

Another product? **Ask** which views it needs.

- [ ] [H] Every screen in the flow is listed and designed (Phase 5). One component on one screen? Write **Doesn't apply**
- [ ] [H] It is clear how people move between screens, how they go back, and what transition they see (Phase 5)
- [ ] [H] Every screen size this product supports. Write the widths. Not known means **Ask**
- [ ] [H] Rearranged for small screens, not only made smaller
- [ ] [+] Works by touch: nothing important appears only on hover
- [ ] [H] Text stays readable with realistic content
- [ ] [H] Responsive behaviour agreed with the Tech Lead

## Step 8: Is it ready to hand over?
- [ ] [H] Notes for what a picture can't show: what a click does, what moves, what resizes
- [ ] [H] Expected behaviour, important user flows and edge cases are explained
- [ ] [H] New components and variants are pointed out
- [ ] [H] Technical considerations and dependencies from step 1 are up to date and included
- [ ] [H] Pages and frames have clear names. Drafts are kept apart from the final version
- [ ] [H] The final version is clearly marked. Old versions are archived once the new one is final, with useful history kept (9)
- [ ] [H] Important design decisions are written down, with the reason (9)
- [ ] [+] Open questions are answered or written down
- [ ] [H] The complete design is reviewed by the Tech Lead, at the level the change needs. This is the second review, after the early one in step 1
- [ ] [H] Product Manager was asked, if requirements, business rules or scope changed
- [ ] [H] The final Figma link is in the ticket, and developers can open it in Dev Mode

Do not call the design ready while a **To do** or **Ask** is left. In a practice round, "Practice, no sign-off needed" doesn't hold it up.

## Step 9: Does the build match the approved design?
Only when there is a build to look at (Phase 7). Compare it with the **approved Figma design**, not with the old live version.

[H] Compare what applies:
- [ ] Layout, alignment, spacing and sizes
- [ ] Text styles, colours and the components used
- [ ] Interactive states: the ones chosen in step 4
- [ ] Screen sizes: the ones chosen in step 7
- [ ] Country differences and different content, where supported
- [ ] Visual consistency: the build looks like it belongs with the rest of the product
- [ ] User experience: the designer went through the whole flow as a user, and it is clear and easy to use
- [ ] Discrepancies are written down and shared with the developers

[+] Write each difference like this, with a screenshot of both sides:

| Where: state and width | Approved design | Build | What to do |
|---|---|---|---|
| | | | Fix the build / Agreed change / Ask |

- Measure sizes where you can. Don't judge small differences by eye.
- If you couldn't check a state or size, write "Not checked".
- [H] An agreed change is updated in Figma and in the ticket (section 9). Until someone agrees, it stays a difference.

## Step 10: Is it released and up to date?
Only when the build has passed step 9 (Phase 8). Practice round: write "Doesn't apply, nothing is released".

**Before release [H]**
- [ ] Final check done in the test environment
- [ ] Open issues are solved or written down
- [ ] The build still matches the approved design
- [ ] QA confirmed that it works. QA answers this, not you
- [ ] The Tech Lead confirmed that it is technically ready
- [ ] The Product Manager knows it is done, and made any release decision that is needed

**After release [H]**
- [ ] Product documentation is updated
- [ ] The change is in the page's changelog
- [ ] Figma has every approved change that was made during the build
- [ ] Figma matches what was released. Compare it with the live product

[+] Do the last four soon after release. If they are skipped, Figma falls behind the live product again.

Never mark a release, a QA check or an approval as done without proof.

## Finish
Give a short summary the designer can show the Tech Lead:

```markdown
# <Component>: design checklist

**Product:** | **Ticket:** | **Date:** | **Practice or real work:**

| Step | Item | Status | Proof or reason |
|---|---|---|---|

## Consistency
| Element | Live | Library | Docs | Figma | Result |
|---|---|---|---|---|---|

## Types and states
| | Needed? | Why |
|---|---|---|

## Interactions
| Action | Result | Edge case |
|---|---|---|

## Dependencies
| What | Owner | Status |
|---|---|---|

## Build differences
| Where | Approved design | Build | What to do |
|---|---|---|---|

## After release
| What | Status | Link |
|---|---|---|
| Product docs | | |
| Changelog | | |
| Figma | | |

## Questions
- Tech Lead:
- Product Manager:
```

Leave out the parts that don't apply. Save it as `<component>-checklist.md` only if the designer wants a file. Ask where.
End with the one next thing to do.

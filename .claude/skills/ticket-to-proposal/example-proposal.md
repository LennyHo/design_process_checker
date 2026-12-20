# DEMO-12 Let buyers save a search

> Made-up ticket, used to test the skill. Not a real company ticket.

## Summary
Home seekers set the same filters again on every visit (ticket). The ticket asks for a button to save a search and come back to it. My reading of the problem behind it: people lose their place between visits.

## What exists today
From the ticket only:
1. The person opens search.
2. They set their filters.
3. They leave, and the filters are gone next time.

Not found: the current filter layout, whether accounts are required, and whether a Favourites or similar page already exists.

## User journey and navigation
1. Set filters and see results.
2. Save the search.
3. Leave, then come back later.
4. Reopen the search with the same filters applied.

Way back: clearing or changing filters never deletes the saved search.

## Options

### Option A: Save button and a saved list
- **Idea:** people choose what to save and can keep several searches.
- **Screen structure:**
```
Search results                Saved searches
[ Filters          ]          [ Name                ]
[ 24 homes  [Save] ]          [ Filter summary      ]
[ Listing card     ]          [ Open ]     [ Delete ]
[ Listing card     ]          [ Next saved search   ]
```
- **Information hierarchy:** results first, filters second, Save third.
- **Main interactions:** tap Save, confirm or edit the name, see a success message. Open a saved search to see its results.
- **Expected functionality:** store, list, open, rename and delete searches for each person.
- **States:** nothing saved yet, saving, failed to save, already saved, signed out.
- **Components:** likely button, name field, message, list and delete confirmation. To check against the library.
- **Good:** does what the ticket asks and supports several searches.
- **Bad:** adds a page to design, build and find.

### Option B: Remember the last search
- **Idea:** no saving needed. The search page offers to continue where the person left off.
- **Screen structure:**
```
Search page
[ Continue your last search ]
[ Filter summary   [Open]   ]
[ Filters                   ]
[ Listings                  ]
```
- **Information hierarchy:** last search first, filters second, listings third.
- **Main interactions:** tap Open to restore the filters, or ignore it and start again.
- **Expected functionality:** remember the most recent filters.
- **States:** first visit (hidden), filters no longer valid, no homes match any more.
- **Components:** likely card and button. To check against the library.
- **Good:** no effort for the person and no new page.
- **Bad:** only one search, and it isn't the button the ticket asked for.

## Comparison
| | Option A | Option B |
|---|---|---|
| Solves the problem | Yes, for several searches | Yes, for the latest search only |
| New components | To check | To check |
| Likely build effort (to confirm) | Higher | Lower |
| Effect on other pages or products | Needs a place in the navigation | Search page only |

## Suggested direction
Option A, because it matches the ticket and people may compare several areas or budgets. Show Option B as the simpler alternative. If time is short, B could come first. The designer decides.

## Questions
**Tech Lead**
- Can filters be stored on the account, or only on the device?
- Is there an existing saved or favourites pattern to reuse?
- What happens to a saved search if a filter is later removed?

**Product Manager**
- Must people sign in to save?
- Is there a limit on saved searches?
- Are alerts for new homes in scope? The ticket doesn't mention them.
- Would remembering only the last search meet the goal?

## Review readiness
For Option A.

| Area | Question | Status | Evidence or question |
|---|---|---|---|
| Functionality | Achieves the outcome? | Yes | Ticket: save a search and come back to it |
| Functionality | Journey clear? | Fix | Where Saved searches sits in the navigation is undecided |
| Functionality | Interactions logical and consistent? | Ask | Is there a similar save action today? |
| Technical feasibility | Works with the existing architecture? | Ask | Can filters be stored on the account? |
| Technical feasibility | Dependencies? | Ask | Does it depend on sign-in? |
| Technical feasibility | New functionality or backend changes? | Ask | Likely, if searches are stored on the account |
| Technical feasibility | Simpler way? | Yes | Option B is the simpler alternative |
| Design consistency | Follows the design system? | Ask | Component library not supplied |
| Design consistency | Reuses components? | Ask | Component library not supplied |
| Design consistency | Avoids unnecessary variations? | Ask | Component library not supplied |
| Design consistency | Consistent with other products? | Ask | Do other products save searches? |
| Implementation complexity | Avoids unnecessary work? | Ask | Is renaming needed in the first version? |
| Implementation complexity | Same result with existing components? | Ask | Can a favourites pattern be reused? |
| Implementation complexity | Affects other pages or products? | Ask | Navigation, at least. Anything else? |

Result: 2 Yes, 1 Fix, 11 Ask. The high number of Asks is because no screens, docs or component list were supplied.

## Review log
| Date | From | Feedback | What changed |
|---|---|---|---|
| | | Not reviewed yet | |

## Assumptions and not checked
- Assumed: people may want more than one saved search.
- Not checked: live screens, product docs, component library, country differences. None were supplied.

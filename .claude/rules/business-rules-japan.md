---
paths:
  - "src/lib/**/*.js"
  - "src/store/**/*.{js,jsx}"
  - "src/pages/**/*.jsx"
  - "src/components/*Modal.jsx"
  - "src/hooks/**/*.js"
---

# Business rules (Japanese labor rules)

The calculations live in `src/lib/calc.js` and `src/lib/time.js`. Reuse them; do not re-implement.

## Time

- A shift whose end ≤ start runs past midnight (e.g. 18:00–01:00). Always use `span()` to get
  `[startMin, endMin]`.
- Default break, 労働基準法 第34条: more than 6h → 45 min, more than 8h → 60 min (`defaultBreak()`).
  The shift form fills it in until the user edits the break.

## Pay

- 深夜割増: work between 22:00 and 05:00 is paid +`settings.nightRate` (default 25 %) (`nightMin()`).
  Breaks are assumed to fall outside night hours.
- Labor cost = worked hours × 時給 + night hours × 時給 × nightRate (`calcShift()`, `summarize()`).
- Open shifts (`staffId: null`) cost ¥0 until assigned.

## Checks — `checkShift()` returns `[{ level, text }]`

- `error`:
  - an overlap with another shift of the same person (`overlaps()`, works across midnight)
  - an approved day off on that date
  - over the person's `maxHours` per week (important for 留学生 with the 28h limit)
- `warn`:
  - a pending day off
  - more than 8h worked in a day
  - more than 40h in the week (`WEEK_LIMIT`)
- The shift form shows errors but does not block saving. Auto-assign skips anyone with an error.

## Workflows

- Auto-assign (✦ button on the schedule): each open shift goes to the staff member with the same main
  position, no errors, and the fewest hours that week.
- Approving a day off offers to turn that person's shifts on that date back into open shifts
  (`useRequestActions().offerUnassign`).
- Deleting a staff member:
  - turns their shifts from today onward into open shifts
  - deletes their past shifts, their requests and their account

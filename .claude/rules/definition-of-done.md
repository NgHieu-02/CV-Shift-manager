# Before finishing a change

A change is done only when all of these hold:

1. `npm run build` passes, with no new warnings.
2. You clicked through the affected pages in `npm run dev`. For a full check:
   - add, edit, delete and drag a shift
   - auto-assign and copy last week
   - export the CSV
   - add, edit and delete a staff member
   - approve and reject a request
   - switch the month in the reports
   - in the settings: save, export and reset
3. If you touched permissions:
   - sign in as each role: `admin`, `misaki`, `linh`
   - check what is hidden, what is read-only and what shows the 403 card
4. If you added UI text: switch to English and to Vietnamese and check that no Japanese UI text is
   left, and that the dev console shows no `[i18n] missing` warnings. Check new UI in dark mode.
5. Big change: run `npm run screenshot` and compare desktop + mobile with `webtest2.jpeg`
   (see `screenshot-review.md`).
6. Report honestly to the user what you verified and what you could not verify (for example
   drag-and-drop, which the automated checks do not cover).

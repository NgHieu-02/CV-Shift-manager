# Mobile friendly (project rule 2 — must follow)

Every page must work at 390px wide (phone) as well as on desktop.

- No horizontal page scroll. The only horizontal scroll allowed is inside the schedule grid
  (`.sch`), and its first column stays sticky.
- Tap targets are at least 40px high.
- Inputs use a 16px font on phones, so iOS does not zoom in on focus.
- Tables become cards under 640px. Every `<td>` except the first (person) cell and the actions cell
  needs a `data-label="…"` attribute, because the label is shown with `td::before`.
- Modals become bottom sheets under 640px.
- Navigation becomes a drawer under 960px, opened with the menu button.
- Page action buttons stretch to full width on phones.

## Breakpoints

| Width | What changes |
| - | - |
| ≤ 1200px | KPIs in 2 columns; the user's name and today's date leave the top nav |
| ≤ 960px | nav → drawer; dashboard and settings become 1 column |
| ≤ 640px | phone: table → cards, modal → bottom sheet, compact schedule (132px sticky column, 136px days) |

Use these breakpoints only. Do not add new ones without a reason.

## Check

Always look at the `*-mobile.png` screenshots (see `screenshot-review.md`), not only the desktop ones.

---
paths:
  - "src/**/*.{jsx,css}"
  - "index.html"
---

# Design system (reference: `webtest2.jpeg`)

A clean, functional scheduler, not decorative.

## Tokens

All colors and sizes come from the CSS variables in `src/styles/base.css` (`:root`). Do not hard-code
new colors outside the palettes (`POSITION_COLORS`, `AVATAR_COLORS` in `src/store/seed.js`).

## Light and dark theme

- The theme is `data-theme="light" | "dark"` on `<html>`.
  - `index.html` sets it before the first paint, so the page does not flash white.
  - `hooks/useTheme.js` changes it and saves it in localStorage `hieu-izakaya-theme`.
  - The first visit follows the OS setting.
- The toggle (moon/sun) sits next to the language button (`components/Prefs.jsx`): in the top nav
  and in the top-right corner of the login page.
- `:root[data-theme='dark']` in `base.css` overrides the tokens.
  - **Every new color must be a token, with a value in both blocks.**
  - Check new UI in both themes (`dark-*` screenshots).
- Shift blocks keep their position colors with dark text (`--shift-text`) in both themes.
- Print always uses light colors (see the print CSS in `schedule.css`).

- Surfaces: white cards on `--bg #f7f8fa`, 1px gray borders `--line`.
- Radius: 4px controls, 3px shift blocks, 8px cards.
- Accent green `--accent #4e8a2e`: primary buttons, active nav, open-shift icon, focus ring.
- Font: Source Sans 3 + Noto Sans JP, with system fallbacks. Numbers use `tabular-nums`.
- Card section titles are small uppercase-style labels (`.card-head h2`).

## Schedule page

- Header:
  - a large bold date-range title (`12月7日 – 13日, 2026 ⌄`) that opens a date jump
  - a joined `‹ | 今日 | ›` button group (`.nav-group`)
  - a row of inline dropdowns (`表示 … ⌄  対象 … ⌄`)
  - square 44px icon buttons on the right
- Grid:
  - a gray header row with `月 7` style day names
  - a sticky first column
  - the **未割当シフト** row on light green (`--open-bg`)
  - today's column on light yellow (`--today`)
- Staff rows: avatar, name, `hours / maxHours` (red when over), chevron.
- **Shift blocks** (`.shift`):
  - background: the solid position color (`--c`)
  - a dark bold compact time (`17–23`, from `shortRange()`)
  - the position label (or the staff name in the position view) as **plain text, with no chip or
    background** (the user asked for this, unlike the reference)
  - one line, with an ellipsis
- Day off: gray striped block. Pending day off: dashed outline.
- Print (`window.print()`) prints only the grid, in landscape.

## Icons

Inline SVG strokes in `src/components/Icon.jsx` (24×24, stroke 1.8). Add new icons to `PATHS` there.
No icon library.

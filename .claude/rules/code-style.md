---
paths:
  - "src/**/*.{js,jsx,css}"
---

# Code style

## Stack limits

- React 19 function components + hooks, JavaScript ES6+ with JSX. No TypeScript.
- No runtime libraries besides `react` and `react-dom`: no router, no state library, no UI kit,
  no CSS framework, no icon library. Ask the user before adding any dependency.
- Routing is the tiny hash router in `src/hooks/useHashRoute.js`.

## Components

- Keep components small. Shared UI goes in `src/components/common.jsx` (`Avatar`, `PageHeader`,
  `Kpi`, `PosTag`, `Field`, `Segmented`, `ColorPicker`, `STATUS`).
- Dialogs use `Modal`.
- For toasts and confirm dialogs, use `useUI()`:
  - `toast(msg, 'ok' | 'warn')`
  - `await confirm({ title, message, okLabel, danger })`
  - never use `window.confirm` or `window.alert`
- Dropdowns use `Dropdown` / `MenuButton` from `src/components/Dropdown.jsx`.

## CSS

- Plain CSS in `src/styles/`:
  - `base.css`: tokens and shared parts
  - `layout.css`: top nav
  - `schedule.css`: the schedule grid and print CSS
  - `pages.css`: the dashboard and phone rules
  - `auth.css`: login, roles and read-only mode
- Use the variables in `base.css :root`. Check that a new class name is not already used elsewhere.

## Accessibility

- Use real `<button>`s. If something else must be clickable, give it `role="button"`, `tabIndex={0}`
  and an Enter handler.
- Icon-only buttons need an `aria-label`, translated with `t()` (see `ui-text-i18n.md`).
- Keep the visible focus ring (`:focus-visible`).

## Do not touch

`legacy-vanilla/` is the old plain-HTML version, kept for reference only. Do not edit it.

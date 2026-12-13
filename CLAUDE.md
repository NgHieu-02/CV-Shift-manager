# CLAUDE.md — 居酒屋 シフト管理

Shift-management web app for an izakaya in Japan. The store name shown in the app is **居酒屋**
(it was ヒエウ居酒屋 until data version 3). The manager plans weekly shifts,
fills open shifts, manages staff, handles day-off requests (休み希望) and checks hours and labor
cost. Staff sign in to see the schedule and their own data. The UI is in Japanese (default),
English and Vietnamese, with a light and a dark theme.

## Stack

- React 19 + JavaScript (ES6+, JSX) + HTML + CSS, built with Vite. No TypeScript.
- Data persistence: `localStorage` only. There is no backend; sign-in is client-side.
- Fonts: Source Sans 3 + Noto Sans JP from Google Fonts, with system fallbacks.

## Commands

```bash
npm install          # once
npm run dev          # dev server → http://localhost:5173
npm run build        # production build → dist/
npm run preview      # serve dist/
npm run screenshot   # build + desktop/mobile screenshots of all pages → screenshots/
```

## Structure

```
src/
  main.jsx, App.jsx    entry; App = providers + hash router + login gate + 403 guard
  store/               store.jsx (useStore), auth.jsx (useAuth), seed.js (demo data, VERSION, migrate)
  lib/                 time.js (dates, formats), calc.js (labor rules), auth.js (roles), crypto.js, file.js
  i18n/                index.jsx (t, tData, sep, LangProvider), en.js, vi.js — key = Japanese text
  hooks/               useHashRoute, useRequestActions, useTheme
  components/          Layout, Prefs (language + theme), Reveal, Modal, ui.jsx (toast/confirm),
                       Dropdown, common.jsx, *Modal, Icon
  pages/               Login, Dashboard, MyPage, Schedule, Staff, Requests, Reports, Settings,
                       Accounts, Account
  styles/              base.css, layout.css, schedule.css, pages.css, auth.css
tools/                 screenshot.sh + helper pages for screenshots
webtest2.jpeg          reference design (current target)
legacy-vanilla/        old plain-HTML version, reference only — do not edit
```

## Status (updated 2026-12-11)

Done and verified (build clean, screenshots compared with `webtest2.jpeg`, automated browser checks):

| Part | State |
| - | - |
| React + Vite rebuild after `webtest2.jpeg` (schedule, dashboard, staff, requests, reports, settings) | done |
| Sign-in + roles admin / manager / staff, 403 guard, password change, lockout | done |
| CLAUDE.md split into `.claude/rules/` (Claude Code rules spec) | done |
| Language switch ja / en / vi (`src/i18n`, 322 keys) | done: 40/40 browser checks passed |
| Light / dark theme toggle | done, persists, no flash, print stays light |
| Store name ヒエウ居酒屋 → 居酒屋 (data v3 migration) | done |
| Shift-block label without chip background | done |

## Next steps

1. Click-test drag-and-drop of shifts by hand: the automated checks do not cover it.
2. Re-run the language check after any new UI text: switch to EN and VI and watch the console for
   `[i18n] missing`. The automated script used for this lived in a temp folder and may be gone.
3. Small polish found in screenshots:
   - English uses plain plurals ("1 shifts")
   - the Vietnamese sort header "Theo tên" wraps on phones
4. Before real use:
   - remove the `DEMO` list in `src/pages/Login.jsx`
   - move sign-in to a server (Supabase or Firebase), because client-side auth is not real security
5. Optional: `git init` (the folder is not a git repository yet), so changes can be tracked.

## Key decisions and why

| Decision | Why |
| - | - |
| Japanese text is the i18n key (`t('シフト追加')`), no i18n library | Code stays readable; no new dependency (the stack rule) |
| Language change remounts the whole app (`LangProvider` key) | Components need no language state; the data is already in localStorage |
| User data is not translated, except seeded demo texts via `tData()` | Names and notes are people's input; demo positions would otherwise look mixed-language |
| Dark mode through CSS tokens only (`:root[data-theme='dark']`) | One place to change; every new color must be a token |
| Theme is set in `index.html` before React | Avoids a white flash on load |
| v2 → v3 migration renames only the exact old name | Keeps any store name the user set themselves |
| Shift labels are plain text, unlike the reference | Explicit user request |
| Staff グエン・ヒエウ and login `admin/hieu1234` keep "hieu" | They are a person's name, not the store name |
| Auth stays client-side (PBKDF2 in localStorage) | Stack is localStorage-only; documented as not secure |

## Rules

Detailed rules live in `.claude/rules/`, one topic per file.

Always loaded (the user's must-follow project rules):

- `screenshot-review.md` — after big changes, screenshot and compare with `webtest2.jpeg`
- `mobile-friendly.md` — every page works at 390px; breakpoints
- `scroll-animation.md` — every section uses `<Reveal>`
- `definition-of-done.md` — checks before calling a change finished

Loaded when you work on matching files:

- `design-system.md` — tokens, light/dark theme, the schedule look (`src/**/*.{jsx,css}`)
- `ui-text-i18n.md` — `t()` for all UI text (ja/en/vi), date formats (`src/**/*.{js,jsx}`)
- `data-model.md` — `db` shape, `mutate`, persistence, migrations (`src/**/*.{js,jsx}`)
- `business-rules-japan.md` — breaks, 深夜割増, shift checks, auto-assign (lib, store, pages, modals)
- `auth-permissions.md` — roles, `can()`, passwords, sessions, guards (`src/**/*.{js,jsx}`)
- `code-style.md` — components, CSS, accessibility, no new dependencies (`src/**/*.{js,jsx,css}`)

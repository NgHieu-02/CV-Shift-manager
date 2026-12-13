---
paths:
  - "src/**/*.{js,jsx}"
  - "tools/shot-login.html"
---

# Sign-in and permissions

## Roles

Roles and permissions are defined **only** in `src/lib/auth.js` (`ROLES`, `PERMISSIONS`, `ROUTE_PERMISSION`).

| Role | Permissions |
| - | - |
| 管理者 `admin` | everything, including `settings.manage` and `accounts.manage` |
| 店長・マネージャー `manager` | `schedule.edit`, `staff.manage`, `requests.approve`, `reports.view`, `cost.view` |
| スタッフ `staff` | none |

What a スタッフ can do:

- see the schedule read-only: own row first with 「あなた」, no labor cost, no other people's day-off
  reasons and no other people's pending requests
- use マイページ (home) and マイアカウント (password change)
- see only their own day-off requests, create new ones and edit their pending ones

## How to check permissions

- In components, ask `useAuth().can('perm')`. **Never compare role names** (`role === 'admin'`).
- Every new route needs an entry in `ROUTE_PERMISSION`. `App.jsx` shows a 403 card for forbidden
  routes, and `Layout` hides nav items the user cannot open.
- Hide or disable what a role cannot do, **and** check again in the save handler (for example
  `RequestModal` re-checks that a スタッフ only saves their own pending request).

## Passwords and sessions

- PBKDF2-SHA256, 100,000 iterations, random 16-byte salt, in `src/lib/crypto.js`. Compare with
  `safeEqual()`.
- Never store, log or toast a plain password.
- Policy (`passwordProblem()`): at least 8 characters, letters and digits.
- 5 failed logins lock that user ID for 5 minutes (`MAX_ATTEMPTS`, `LOCK_MINUTES`).
- Web Crypto needs a secure context: https or localhost.
- Session key `hieu-izakaya-session`:
  - with 「ログイン状態を保持」: localStorage, 30 days
  - otherwise: sessionStorage, 12 hours

## Guards

- There must always be at least one active admin.
- Users cannot delete, deactivate or demote themselves.
- Deleting a staff member deletes their account.

## Limitation — tell the user when relevant

This is client-side only. It controls the UI, not real security: anyone with DevTools can edit
localStorage. Real protection needs a server (for example Supabase or Firebase auth with row-level
security). Do not describe it as secure.

## Demo accounts

Listed on the login screen; the `DEMO` list in `src/pages/Login.jsx` must be removed before real use.

- `admin / hieu1234`
- `misaki / misaki1234`
- `linh / linh1234`
- `aoi / aoi12345`

The hashes are in `seedAccounts()` in `src/store/seed.js`.

---
paths:
  - "src/**/*.{js,jsx}"
---

# Data model and persistence

All data is one object `db`, kept in `localStorage` under the key `hieu-izakaya-react-v1` by
`src/store/store.jsx`. There is no backend.

```js
settings:  { storeName, open: 'HH:MM', close: 'HH:MM', nightRate: 0.25 }
positions: { id, name, color: '#hex' }        // ホール, キッチン, ドリンク, 案内・レジ, 店長, 研修 …
staff:     { id, name, kana, positionId, wage /* 円/時 */, maxHours /* per week */, phone, note, color }
shifts:    { id, date: 'YYYY-MM-DD', staffId /* null = open shift (未割当) */, positionId,
             start: 'HH:MM', end: 'HH:MM', break /* minutes */, note }
requests:  { id, staffId, date, reason, status: 'pending' | 'approved' | 'rejected', createdAt }
accounts:  { id, staffId, loginId, role, salt, hash, active, createdAt, lastLoginAt }
```

## Rules

- Read data with `useStore()`: `{ db, mutate, replace, reset, staffById, posById }`.
- Change data **only** with `mutate(d => { … })`. It receives a deep copy.
- Keep the mutate function pure. Create ids with `uid()` (`src/lib/file.js`) **before** calling
  `mutate`, because React StrictMode runs state updaters twice in dev.
- Never write to `localStorage` for app data anywhere else. The only other keys are:
  - the session keys in `store/auth.jsx`
  - `hieu-izakaya-lang`, in `src/i18n`
  - `hieu-izakaya-theme`, in `hooks/useTheme.js` and `index.html`
- Demo data is generated around the current week in `src/store/seed.js`.
- Current `VERSION` is 3. v1 → v2 added `accounts`; v2 → v3 renamed the store
  ヒエウ居酒屋 → 居酒屋, keeping any name the user chose themselves.
- If the shape changes incompatibly:
  - bump `VERSION` in `seed.js`
  - extend `migrate()` so stored data from older versions is upgraded, not thrown away
- Backup import goes through `replace()`. It rejects data without at least one active admin account.

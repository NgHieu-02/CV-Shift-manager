---
paths:
  - "src/**/*.{js,jsx}"
---

# UI text, languages and formats

The UI is in Japanese (the default), English and Vietnamese. The user switches language with the
button in the top nav or on the login page (`components/Prefs.jsx`). The choice is saved in
localStorage `hieu-izakaya-lang`.

## Writing text

- **Japanese is the source text and also the dictionary key.** Every visible string goes through
  `t()` from `src/i18n`:
  - JSX text: `{t('シフト追加')}`
  - attributes: `label={t('メモ')}`, `aria-label={t('閉じる')}`
  - values: `t('{n} 件を割り当てました', { n })`. Never build sentences with template strings.
  - toasts, confirm dialogs and errors, including those in `lib/calc.js`, `lib/crypto.js` and
    `store/auth.jsx`
  - CSV headers
- **Every new key needs an entry in both `src/i18n/en.js` and `src/i18n/vi.js`**, with the same
  `{placeholders}`. In dev, a missing key logs `[i18n] missing …` in the console.
- Module-level constants (NAV, STATUS, ROLES, SORTS, PRESETS) keep their Japanese text and are
  translated where they are shown: `t(n.label)`. Do not call `t()` at module level, because the text
  would stay in the language that was active when the module loaded.
- When one Japanese word has two meanings, add a context:
  - `t('却下|action')` is the button "Reject"
  - `t('却下')` is the status "Rejected"
  - Japanese shows only the part before `|`.
- User data (staff names, positions, notes, reasons) is not UI text. Show it with `tData()`: seeded
  demo texts are translated, and anything the user typed is shown unchanged.
- For list separators use `sep()`, which gives 「・」 in Japanese and ` · ` otherwise. Do not
  hard-code 「・」.
- Changing the language remounts the whole app (the `LangProvider` key), so components need no
  language state of their own.
- Identifiers and code comments are in English.

## Formats

Use the helpers in `src/lib/time.js`. Never format by hand.

| Value | ja | en | vi | Helper |
| - | - | - | - | - |
| Date | `12/8(火)` | `Tue 12/8` | `T3 8/12` | `dayLabel()` |
| Long date | `2026年12月8日(火)` | `Tue, Dec 8, 2026` | `Thứ Ba, 8/12/2026` | `longDate()` |
| Weekday | `火` | `Tue` | `T3` | `wd(i)` |
| Month | `2026年12月` | `December 2026` | `Tháng 12/2026` | `monthTitle(y, m)` |
| Week | `12月7日 – 13日, 2026` | `Dec 7 – 13, 2026` | `7 – 13/12/2026` | `weekRangeTitle(days)` |

These formats are the same in every language:

| Value | Format | Helper |
| - | - | - |
| Time | `HH:MM` (24h) | — |
| Time on a shift block | `17–23`, `17:30–23` | `shortRange()` |
| Duration | `7h 30m` | `fmtH()` |
| Hours number | `29.5` | `hoursNum()` |
| Money | `¥12,345` (short: `¥51k`) | `yen()`, `yenK()` |

- Weeks start on Monday (`startOfWeek()`).
- Day headers show Saturday in blue and Sunday in red.

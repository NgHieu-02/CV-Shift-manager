// UI language: Japanese is the default and the source text. t('日本語の文') looks the Japanese text
// up in the en / vi dictionaries, so the code stays readable. Missing entries fall back to Japanese.
import { createContext, Fragment, useCallback, useContext, useMemo, useState } from 'react';
import en from './en';
import vi from './vi';

export const LANGS = [
  { value: 'ja', short: 'JA', label: '日本語' },
  { value: 'en', short: 'EN', label: 'English' },
  { value: 'vi', short: 'VI', label: 'Tiếng Việt' },
];
const DICTS = { en, vi };
const KEY = 'hieu-izakaya-lang';

function initialLang() {
  try {
    const saved = localStorage.getItem(KEY);
    if (LANGS.some((l) => l.value === saved)) return saved;
  } catch {
    /* storage unavailable */
  }
  const nav = (typeof navigator !== 'undefined' && navigator.language) || '';
  if (nav.startsWith('vi')) return 'vi';
  if (nav.startsWith('en')) return 'en';
  return 'ja';
}

let current = initialLang();
if (typeof document !== 'undefined') document.documentElement.lang = current;

/** Current language, also usable outside React (time.js, calc.js). */
export const getLang = () => current;

const warned = new Set();

/**
 * Translate a Japanese source string. vars fill {name} placeholders.
 * 'text|context' tells apart the same Japanese word with two meanings (却下|action = "Reject");
 * Japanese shows only the part before |.
 */
export function t(ja, vars) {
  let s = ja.includes('|') ? ja.slice(0, ja.indexOf('|')) : ja;
  if (current !== 'ja') {
    const hit = DICTS[current][ja];
    if (hit !== undefined) s = hit;
    else if (import.meta.env.DEV && !warned.has(ja)) {
      warned.add(ja);
      console.warn(`[i18n] missing ${current}: ${ja}`);
    }
  }
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s;
}

/**
 * Translate user data (position names, notes, reasons) when it is one of the seeded demo texts.
 * Anything the user typed is shown unchanged, without a warning.
 */
export const tData = (s) => (!s || current === 'ja' ? s : DICTS[current][s] ?? s);

/** List separator: 「・」 in Japanese, ' · ' in English and Vietnamese. */
export const sep = () => (current === 'ja' ? '・' : ' · ');

const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setState] = useState(current);

  const setLang = useCallback((l) => {
    current = l;
    document.documentElement.lang = l;
    try { localStorage.setItem(KEY, l); } catch { /* ignore */ }
    setState(l);
  }, []);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  // key: the whole app remounts with the new language (data is already in localStorage).
  return (
    <LangContext.Provider value={value}>
      <Fragment key={lang}>{children}</Fragment>
    </LangContext.Provider>
  );
}

export const useLang = () => useContext(LangContext);

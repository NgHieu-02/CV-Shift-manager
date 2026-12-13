// Language switch (日本語 / English / Tiếng Việt) and light / dark theme toggle.
import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { LANGS, t, useLang } from '../i18n';
import { useTheme } from '../hooks/useTheme';

export function LangSwitcher() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = LANGS.find((l) => l.value === lang);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="dd lang-switch" ref={ref}>
      <button
        type="button"
        className="pref-btn"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('言語')}
        title={t('言語')}
      >
        <Icon name="globe" size={18} />
        <span>{current.short}</span>
      </button>
      {open && (
        <ul className="dd-menu right" role="listbox">
          {LANGS.map((l) => (
            <li key={l.value}>
              <button
                type="button"
                role="option"
                aria-selected={l.value === lang}
                className={l.value === lang ? 'active' : ''}
                onClick={() => { setOpen(false); if (l.value !== lang) setLang(l.value); }}
              >
                <b className="lang-code">{l.short}</b>
                <span>{l.label}</span>
                {l.value === lang && <Icon name="check" size={15} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';
  const label = dark ? t('ライトモードに切り替え') : t('ダークモードに切り替え');
  return (
    <button type="button" className="pref-btn icon-only" onClick={toggle} aria-label={label} title={label} aria-pressed={dark}>
      <Icon name={dark ? 'sun' : 'moon'} size={18} />
    </button>
  );
}

export default function Prefs() {
  return (
    <div className="prefs">
      <LangSwitcher />
      <ThemeToggle />
    </div>
  );
}

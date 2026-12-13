import { useCallback, useState } from 'react';

// Light / dark theme. index.html sets data-theme before React starts, so there is no white flash.
const KEY = 'hieu-izakaya-theme';

const read = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

export function useTheme() {
  const [theme, setState] = useState(read);

  const setTheme = useCallback((next) => {
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(KEY, next); } catch { /* ignore */ }
    setState(next);
  }, []);

  const toggle = useCallback(() => setTheme(read() === 'dark' ? 'light' : 'dark'), [setTheme]);
  return { theme, setTheme, toggle };
}

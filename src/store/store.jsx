// Global data store: React context + localStorage. All writes go through mutate().
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { migrate, seed } from './seed';

const KEY = 'hieu-izakaya-react-v1';
const LISTS = ['positions', 'staff', 'shifts', 'requests', 'accounts'];

function load() {
  try {
    const d = migrate(JSON.parse(localStorage.getItem(KEY)));
    if (d) return d;
  } catch {
    /* fall through to seed */
  }
  return seed();
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [db, setDb] = useState(load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(db));
  }, [db]);

  /** mutate(d => { d.shifts.push(...) }) — fn edits a deep copy; keep it free of side effects. */
  const mutate = useCallback((fn) => {
    setDb((prev) => {
      const next = structuredClone(prev);
      fn(next);
      return next;
    });
  }, []);

  /** Replaces all data (backup import). The backup must still contain at least one active admin. */
  const replace = useCallback((raw) => {
    const data = migrate(raw);
    const ok = data && data.settings && LISTS.every((k) => Array.isArray(data[k]))
      && data.accounts.some((a) => a.role === 'admin' && a.active);
    if (!ok) throw new Error('invalid data');
    setDb(data);
  }, []);

  const reset = useCallback(() => setDb(seed()), []);

  const value = useMemo(() => ({
    db,
    mutate,
    replace,
    reset,
    staffById: new Map(db.staff.map((s) => [s.id, s])),
    posById: new Map(db.positions.map((p) => [p.id, p])),
  }), [db, mutate, replace, reset]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);

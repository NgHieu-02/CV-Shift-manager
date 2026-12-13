// Sign-in, session and permissions: const { user, login, logout, changePassword, can } = useAuth();
// Client-side only (localStorage): it limits what the UI shows and allows; it is not server security.
import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useStore } from './store';
import { can as roleCan, LOCK_MINUTES, MAX_ATTEMPTS, SESSION_HOURS } from '../lib/auth';
import { t } from '../i18n';
import { cryptoAvailable, hashPassword, newSalt, passwordProblem, safeEqual } from '../lib/crypto';

const SESSION_KEY = 'hieu-izakaya-session';
const ATTEMPTS_KEY = 'hieu-izakaya-login-attempts';

function readSession() {
  for (const storage of [sessionStorage, localStorage]) {
    try {
      const s = JSON.parse(storage.getItem(SESSION_KEY));
      if (s && s.expires > Date.now()) return s;
      storage.removeItem(SESSION_KEY);
    } catch {
      /* ignore broken session */
    }
  }
  return null;
}

const readAttempts = () => {
  try { return JSON.parse(localStorage.getItem(ATTEMPTS_KEY)) || {}; } catch { return {}; }
};
const writeAttempts = (a) => localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(a));

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { db, mutate, staffById } = useStore();
  const [session, setSession] = useState(readSession);

  const account = session ? db.accounts.find((a) => a.id === session.accountId && a.active) : null;

  const login = useCallback(async (loginId, password, remember) => {
    if (!cryptoAvailable()) {
      return { ok: false, error: t('この接続ではログインできません。https または localhost で開いてください。') };
    }
    const id = loginId.trim().toLowerCase();
    const attempts = readAttempts();
    const rec = attempts[id];
    if (rec?.until > Date.now()) {
      const min = Math.ceil((rec.until - Date.now()) / 60000);
      return { ok: false, error: t('ログインに続けて失敗したため、ロックされています。{min}分後にもう一度お試しください。', { min }) };
    }
    const acc = db.accounts.find((a) => a.loginId.toLowerCase() === id);
    const hash = acc ? await hashPassword(password, acc.salt) : await hashPassword(password, newSalt());
    if (!acc || !safeEqual(hash, acc.hash)) {
      const count = (rec?.count || 0) + 1;
      attempts[id] = count >= MAX_ATTEMPTS ? { count: 0, until: Date.now() + LOCK_MINUTES * 60000 } : { count };
      writeAttempts(attempts);
      return {
        ok: false,
        error: count >= MAX_ATTEMPTS
          ? t('{n}回失敗したため、{min}分間ロックしました。', { n: MAX_ATTEMPTS, min: LOCK_MINUTES })
          : t('ユーザーIDまたはパスワードが正しくありません。'),
      };
    }
    if (!acc.active) return { ok: false, error: t('このアカウントは無効になっています。管理者に連絡してください。') };

    delete attempts[id];
    writeAttempts(attempts);
    const s = { accountId: acc.id, expires: Date.now() + (remember ? SESSION_HOURS.remember : SESSION_HOURS.normal) * 3600000 };
    (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(s));
    const now = new Date().toISOString();
    mutate((d) => { d.accounts.find((a) => a.id === acc.id).lastLoginAt = now; });
    setSession(s);
    return { ok: true };
  }, [db.accounts, mutate]);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    setSession(null);
    location.hash = '#/home';
  }, []);

  /** Sets a new password for an account. Pass `current` to require the old password. */
  const setPassword = useCallback(async (accountId, next, current) => {
    const acc = db.accounts.find((a) => a.id === accountId);
    if (!acc) return { ok: false, error: t('アカウントが見つかりません') };
    if (current !== undefined && !safeEqual(await hashPassword(current, acc.salt), acc.hash)) {
      return { ok: false, error: t('現在のパスワードが正しくありません') };
    }
    const problem = passwordProblem(next);
    if (problem) return { ok: false, error: problem };
    const salt = newSalt();
    const hash = await hashPassword(next, salt);
    mutate((d) => { Object.assign(d.accounts.find((a) => a.id === accountId), { salt, hash }); });
    return { ok: true };
  }, [db.accounts, mutate]);

  const value = useMemo(() => {
    const user = account ? { account, staff: staffById.get(account.staffId), role: account.role } : null;
    return {
      user,
      login,
      logout,
      setPassword,
      can: (perm) => !!user && roleCan(user.role, perm),
    };
  }, [account, staffById, login, logout, setPassword]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

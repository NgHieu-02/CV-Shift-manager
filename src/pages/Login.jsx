import { useState } from 'react';
import Icon from '../components/Icon';
import Reveal from '../components/Reveal';
import { useAuth } from '../store/auth';
import { useStore } from '../store/store';
import { ROLES } from '../lib/auth';
import { t } from '../i18n';
import Prefs from '../components/Prefs';

// Demo only: lets people try each role. Remove this list before real use.
const DEMO = [
  { loginId: 'admin', password: 'hieu1234', role: 'admin' },
  { loginId: 'misaki', password: 'misaki1234', role: 'manager' },
  { loginId: 'linh', password: 'linh1234', role: 'staff' },
];

export default function Login() {
  const { login } = useAuth();
  const { db } = useStore();
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!loginId.trim() || !password) {
      setError(t('ユーザーIDとパスワードを入力してください。'));
      return;
    }
    setBusy(true);
    setError('');
    const res = await login(loginId, password, remember);
    setBusy(false);
    if (!res.ok) setError(res.error);
  };

  return (
    <div className="login-page">
      <div className="login-prefs"><Prefs /></div>
      <Reveal className="login-brand">
        <span className="logo-mark lg">居</span>
        <div>
          <strong>{db.settings.storeName}</strong>
          <small>{t('シフト管理システム')}</small>
        </div>
      </Reveal>

      <Reveal as="form" className="login-card" onSubmit={submit} delay={1} noValidate>
        <h1>{t('ログイン')}</h1>
        <p className="muted">{t('スタッフ用アカウントでログインしてください。')}</p>

        {error && (
          <div className="form-error" role="alert"><Icon name="alert" size={16} />{error}</div>
        )}

        <label className="field">
          <span>{t('ユーザーID')}</span>
          <input value={loginId} onChange={(e) => setLoginId(e.target.value)} autoComplete="username" autoCapitalize="none" autoFocus />
        </label>
        <label className="field">
          <span>{t('パスワード')}</span>
          <span className="pw-wrap">
            <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            <button type="button" className="pw-toggle" onClick={() => setShow((s) => !s)} aria-label={show ? t('パスワードを隠す') : t('パスワードを表示')}>
              <Icon name={show ? 'eyeOff' : 'eye'} size={18} />
            </button>
          </span>
        </label>
        <label className="check">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <span>{t('ログイン状態を保持する（30日間）')}</span>
        </label>
        <button type="submit" className="btn primary block" disabled={busy}>
          <Icon name="lock" size={16} />{busy ? t('ログイン中…') : t('ログイン')}
        </button>
        <p className="login-note">{t('パスワードを忘れた場合は、管理者に再設定を依頼してください。')}</p>
      </Reveal>

      <Reveal className="demo-box" delay={2}>
        <div className="demo-head"><Icon name="key" size={16} />{t('デモ用アカウント（クリックで入力）')}</div>
        <div className="demo-list">
          {DEMO.map((d) => (
            <button key={d.loginId} type="button" onClick={() => { setLoginId(d.loginId); setPassword(d.password); setError(''); }}>
              <b>{t(ROLES[d.role].label)}</b>
              <span>{d.loginId} / {d.password}</span>
            </button>
          ))}
        </div>
      </Reveal>
    </div>
  );
}

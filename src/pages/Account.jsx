import { useState } from 'react';
import Icon from '../components/Icon';
import Reveal from '../components/Reveal';
import { Avatar, Field, PageHeader, PosTag } from '../components/common';
import { useAuth } from '../store/auth';
import { useStore } from '../store/store';
import { useUI } from '../components/ui';
import { ROLES } from '../lib/auth';
import { t } from '../i18n';

/** マイアカウント: profile and password change, for every signed-in user. */
export default function Account() {
  const { user, setPassword, logout } = useAuth();
  const { posById } = useStore();
  const { toast } = useUI();
  const [f, setF] = useState({ current: '', next: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (f.next !== f.confirm) {
      setError(t('新しいパスワードが一致しません'));
      return;
    }
    setBusy(true);
    const res = await setPassword(user.account.id, f.next, f.current);
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setError('');
    setF({ current: '', next: '', confirm: '' });
    toast(t('パスワードを変更しました'));
  };

  return (
    <>
      <PageHeader
        title={t('マイアカウント')}
        sub={t('ログイン情報とパスワードの管理')}
        actions={<button type="button" className="btn" onClick={logout}><Icon name="logout" size={16} />{t('ログアウト')}</button>}
      />
      <div className="dash-grid">
        <Reveal className="card">
          <div className="card-head"><h2>{t('プロフィール')}</h2></div>
          <div className="profile-block">
            <Avatar staff={user.staff} size={56} />
            <div>
              <strong>{user.staff?.name}</strong>
              <small>{user.staff?.kana}</small>
            </div>
          </div>
          <dl className="dl">
            <dt>{t('ユーザーID')}</dt><dd>{user.account.loginId}</dd>
            <dt>{t('権限')}</dt><dd><span className={`role-badge r-${user.role}`}><Icon name="shield" size={14} />{t(ROLES[user.role].label)}</span></dd>
            <dt>{t('ポジション')}</dt><dd><PosTag pos={posById.get(user.staff?.positionId)} /></dd>
            <dt>{t('できること')}</dt><dd>{t(ROLES[user.role].desc)}</dd>
          </dl>
        </Reveal>

        <Reveal as="form" className="card" onSubmit={submit} delay={1}>
          <div className="card-head"><h2>{t('パスワード変更')}</h2></div>
          {error && <div className="form-error" role="alert"><Icon name="alert" size={16} />{error}</div>}
          <div className="form-grid one">
            <Field label={t('現在のパスワード')}><input type="password" value={f.current} onChange={set('current')} autoComplete="current-password" required /></Field>
            <Field label={t('新しいパスワード')}><input type="password" value={f.next} onChange={set('next')} autoComplete="new-password" required /></Field>
            <Field label={t('新しいパスワード（確認）')}><input type="password" value={f.confirm} onChange={set('confirm')} autoComplete="new-password" required /></Field>
          </div>
          <p className="hint">{t('8文字以上で、英字と数字を両方含めてください。')}</p>
          <div className="form-actions"><button type="submit" className="btn primary" disabled={busy}>{busy ? t('変更中…') : t('パスワードを変更')}</button></div>
        </Reveal>
      </div>
    </>
  );
}

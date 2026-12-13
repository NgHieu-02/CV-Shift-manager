import { useState } from 'react';
import Modal from './Modal';
import Icon from './Icon';
import { Field } from './common';
import { useStore } from '../store/store';
import { useAuth } from '../store/auth';
import { useUI } from './ui';
import { ROLES } from '../lib/auth';
import { hashPassword, newSalt, passwordProblem } from '../lib/crypto';
import { uid } from '../lib/file';
import { t } from '../i18n';

/** Create or edit an account (admin only). Leave the password empty on edit to keep it. */
export default function AccountModal({ account, onClose }) {
  const { db, mutate } = useStore();
  const { user, setPassword } = useAuth();
  const { toast } = useUI();
  const isNew = !account;
  const isSelf = account?.id === user.account.id;
  const freeStaff = db.staff.filter((s) => !db.accounts.some((a) => a.staffId === s.id) || s.id === account?.staffId);
  const [f, setF] = useState(() => account
    ? { ...account, password: '' }
    : { staffId: freeStaff[0]?.id || '', loginId: '', role: 'staff', active: true, password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const activeAdmins = db.accounts.filter((a) => a.role === 'admin' && a.active && a.id !== account?.id).length;

  const save = async () => {
    const loginId = f.loginId.trim().toLowerCase();
    if (!f.staffId) return setError(t('スタッフを選んでください'));
    if (!/^[a-z0-9._-]{3,32}$/.test(loginId)) return setError(t('ユーザーIDは半角英数字・._- の3〜32文字にしてください'));
    if (db.accounts.some((a) => a.loginId.toLowerCase() === loginId && a.id !== account?.id)) return setError(t('このユーザーIDはすでに使われています'));
    if ((isNew || f.password) && passwordProblem(f.password)) return setError(passwordProblem(f.password));
    if (!isNew && account.role === 'admin' && (f.role !== 'admin' || !f.active) && activeAdmins === 0) {
      return setError(t('有効な管理者が1人もいなくなるため変更できません'));
    }
    setBusy(true);
    const data = { staffId: f.staffId, loginId, role: f.role, active: !!f.active };
    if (isNew) {
      const id = uid();
      const salt = newSalt();
      const hash = await hashPassword(f.password, salt);
      const createdAt = new Date().toISOString();
      mutate((d) => { d.accounts.push({ ...data, id, salt, hash, createdAt, lastLoginAt: null }); });
    } else {
      mutate((d) => { Object.assign(d.accounts.find((a) => a.id === account.id), data); });
      if (f.password) await setPassword(account.id, f.password);
    }
    setBusy(false);
    toast(isNew ? t('アカウントを作成しました') : t('アカウントを更新しました'));
    onClose();
  };

  return (
    <Modal
      title={isNew ? t('アカウントを作成') : t('アカウントを編集')}
      onClose={onClose}
      footer={(
        <>
          <span className="spacer" />
          <button type="button" className="btn" onClick={onClose}>{t('キャンセル')}</button>
          <button type="button" className="btn primary" onClick={save} disabled={busy}>{busy ? t('保存中…') : t('保存')}</button>
        </>
      )}
    >
      {error && <div className="form-error" role="alert"><Icon name="alert" size={16} />{error}</div>}
      {isNew && !freeStaff.length ? (
        <p className="muted">{t('アカウントのないスタッフがいません。先にスタッフを追加してください。')}</p>
      ) : (
        <div className="form-grid">
          <Field label={t('スタッフ')} className="span-2">
            <select value={f.staffId} onChange={set('staffId')} disabled={!isNew}>
              {freeStaff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </Field>
          <Field label={t('ユーザーID')}><input value={f.loginId} onChange={set('loginId')} autoCapitalize="none" placeholder={t('例：tanaka')} /></Field>
          <Field label={t('権限')}>
            <select value={f.role} onChange={set('role')} disabled={isSelf}>
              {Object.entries(ROLES).map(([k, r]) => <option key={k} value={k}>{t(r.label)}</option>)}
            </select>
          </Field>
          <Field label={isNew ? t('初期パスワード') : t('新しいパスワード（変更する場合のみ）')} className="span-2">
            <input type="text" value={f.password} onChange={set('password')} autoComplete="new-password" placeholder={t('8文字以上・英字と数字')} />
          </Field>
          {!isNew && (
            <label className="check span-2">
              <input type="checkbox" checked={f.active} onChange={set('active')} disabled={isSelf} />
              <span>{t('このアカウントを有効にする（無効にするとログインできません）')}</span>
            </label>
          )}
          <p className="hint span-2">{t(ROLES[f.role].label)}：{t(ROLES[f.role].desc)}</p>
        </div>
      )}
    </Modal>
  );
}

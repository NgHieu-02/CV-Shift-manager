import { useState } from 'react';
import Icon from '../components/Icon';
import Reveal from '../components/Reveal';
import { Avatar, PageHeader } from '../components/common';
import AccountModal from '../components/AccountModal';
import { useStore } from '../store/store';
import { useAuth } from '../store/auth';
import { useUI } from '../components/ui';
import { ROLES } from '../lib/auth';
import { t } from '../i18n';

const fmtDateTime = (s) => {
  if (!s) return '—';
  const d = new Date(s);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/** アカウント管理 (admin only): who can sign in and with which role. */
export default function Accounts() {
  const { db, mutate, staffById } = useStore();
  const { user } = useAuth();
  const { toast, confirm } = useUI();
  const [modal, setModal] = useState(null);

  const remove = async (acc) => {
    const ok = await confirm({
      title: t('アカウントを削除'),
      message: t('{name} さんのアカウント（{id}）を削除します。スタッフ情報とシフトは残ります。', { name: staffById.get(acc.staffId)?.name, id: acc.loginId }),
      okLabel: t('削除する'),
      danger: true,
    });
    if (!ok) return;
    mutate((d) => { d.accounts = d.accounts.filter((a) => a.id !== acc.id); });
    toast(t('アカウントを削除しました'));
  };

  const noAccount = db.staff.filter((s) => !db.accounts.some((a) => a.staffId === s.id));

  return (
    <>
      <PageHeader
        title={t('アカウント管理')}
        sub={t('{n} 件のアカウント・アカウントのないスタッフ {m} 名', { n: db.accounts.length, m: noAccount.length })}
        actions={<button type="button" className="btn primary" onClick={() => setModal({})} disabled={!noAccount.length}><Icon name="plus" size={16} />{t('アカウント作成')}</button>}
      />
      <div className="role-cards">
        {Object.entries(ROLES).map(([k, r], i) => (
          <Reveal key={k} className="role-card" delay={i}>
            <span className={`role-badge r-${k}`}><Icon name="shield" size={14} />{t(r.label)}</span>
            <small>{t(r.desc)}</small>
            <b>{t('{n} 名', { n: db.accounts.filter((a) => a.role === k).length })}</b>
          </Reveal>
        ))}
      </div>
      <Reveal className="card flush" delay={1}>
        <table className="table">
          <thead>
            <tr><th>{t('スタッフ')}</th><th>{t('ユーザーID')}</th><th>{t('権限')}</th><th>{t('状態')}</th><th>{t('最終ログイン')}</th><th aria-label={t('操作')} /></tr>
          </thead>
          <tbody>
            {db.accounts.map((a, i) => {
              const st = staffById.get(a.staffId);
              const self = a.id === user.account.id;
              return (
                <Reveal as="tr" key={a.id} delay={i}>
                  <td>
                    <div className="person">
                      <Avatar staff={st} size={34} />
                      <span><strong>{st?.name || t('（削除済み）')}{self && <em className="you">{t('あなた')}</em>}</strong><small>{st?.kana}</small></span>
                    </div>
                  </td>
                  <td data-label={t('ユーザーID')}><code>{a.loginId}</code></td>
                  <td data-label={t('権限')}><span className={`role-badge r-${a.role}`}><Icon name="shield" size={14} />{t(ROLES[a.role].label)}</span></td>
                  <td data-label={t('状態')}><span className={`badge ${a.active ? 'b-approved' : 'b-rejected'}`}>{a.active ? t('有効') : t('無効')}</span></td>
                  <td className="muted" data-label={t('最終ログイン')}>{fmtDateTime(a.lastLoginAt)}</td>
                  <td className="row-actions">
                    <button type="button" className="icon-btn ghost" onClick={() => setModal({ account: a })} title={t('編集・パスワード再設定')} aria-label={t('編集')}><Icon name="edit" size={16} /></button>
                    {!self && <button type="button" className="icon-btn ghost" onClick={() => remove(a)} title={t('削除')} aria-label={t('削除')}><Icon name="trash" size={16} /></button>}
                  </td>
                </Reveal>
              );
            })}
          </tbody>
        </table>
      </Reveal>
      <p className="hint">{t('ログイン情報はこのブラウザ内（localStorage）に保存されます。パスワードはハッシュ化して保存されますが、本番運用ではサーバー側の認証を使ってください。')}</p>
      {modal && <AccountModal account={modal.account} onClose={() => setModal(null)} />}
    </>
  );
}

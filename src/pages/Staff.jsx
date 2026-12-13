import { useState } from 'react';
import Icon from '../components/Icon';
import Reveal from '../components/Reveal';
import { Avatar, PageHeader, PosTag } from '../components/common';
import StaffModal from '../components/StaffModal';
import { useStore } from '../store/store';
import { useUI } from '../components/ui';
import { useAuth } from '../store/auth';
import { summarize } from '../lib/calc';
import { addDays, hoursNum, iso, startOfWeek, todayISO, yen } from '../lib/time';
import { t, tData } from '../i18n';

export default function Staff() {
  const { db, mutate, posById } = useStore();
  const { toast, confirm } = useUI();
  const [modal, setModal] = useState(null);
  const [q, setQ] = useState('');

  const ws = startOfWeek(new Date());
  const from = iso(ws);
  const to = iso(addDays(ws, 6));
  const month = todayISO().slice(0, 7);
  const query = q.trim().toLowerCase();
  const list = db.staff.filter((s) => !query || s.name.toLowerCase().includes(query) || (s.kana || '').includes(query));

  const { user } = useAuth();

  const remove = async (st) => {
    if (st.id === user.staff?.id) {
      toast(t('自分自身は削除できません'), 'warn');
      return;
    }
    if (db.accounts.some((a) => a.staffId === st.id && a.role === 'admin') && !db.accounts.some((a) => a.staffId !== st.id && a.role === 'admin' && a.active)) {
      toast(t('最後の管理者は削除できません'), 'warn');
      return;
    }
    const ok = await confirm({
      title: t('スタッフを削除'),
      message: t('{name} さんを削除します。今日以降のシフトは未割当シフトに戻り、過去のシフト・休み希望・ログインアカウントは削除されます。', { name: st.name }),
      okLabel: t('削除する'),
      danger: true,
    });
    if (!ok) return;
    const today = todayISO();
    mutate((d) => {
      d.staff = d.staff.filter((s) => s.id !== st.id);
      d.shifts = d.shifts
        .filter((s) => !(s.staffId === st.id && s.date < today))
        .map((s) => (s.staffId === st.id ? { ...s, staffId: null } : s));
      d.requests = d.requests.filter((r) => r.staffId !== st.id);
      d.accounts = d.accounts.filter((a) => a.staffId !== st.id);
    });
    toast(t('スタッフを削除しました'));
  };

  return (
    <>
      <PageHeader
        title={t('スタッフ')}
        sub={t('{n} 名が登録されています', { n: db.staff.length })}
        actions={(
          <>
            <label className="search">
              <Icon name="search" size={16} />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('名前・ふりがなで検索')} />
            </label>
            <button type="button" className="btn primary" onClick={() => setModal({})}><Icon name="plus" size={16} />{t('スタッフ追加')}</button>
          </>
        )}
      />
      <Reveal className="card flush" delay={1}>
        <table className="table">
          <thead>
            <tr>
              <th>{t('名前')}</th><th>{t('ポジション')}</th><th className="num">{t('時給')}</th><th>{t('今週の勤務 / 上限')}</th>
              <th className="num">{t('今月の給与見込み')}</th><th>{t('電話番号')}</th><th>{t('メモ')}</th><th aria-label={t('操作')} />
            </tr>
          </thead>
          <tbody>
            {list.map((st, i) => {
              const w = summarize(db.shifts.filter((s) => s.staffId === st.id && s.date >= from && s.date <= to), db);
              const m = summarize(db.shifts.filter((s) => s.staffId === st.id && s.date.startsWith(month)), db);
              const ratio = st.maxHours ? w.work / (st.maxHours * 60) : 0;
              return (
                <Reveal as="tr" key={st.id} delay={i}>
                  <td>
                    <div className="person">
                      <Avatar staff={st} size={34} />
                      <span><strong>{st.name}</strong><small>{st.kana}</small></span>
                    </div>
                  </td>
                  <td data-label={t('ポジション')}><PosTag pos={posById.get(st.positionId)} /></td>
                  <td className="num" data-label={t('時給')}>{yen(st.wage)}</td>
                  <td data-label={t('今週の勤務 / 上限')}>
                    <div className={`meter${ratio > 1 ? ' over' : ''}`}>
                      <div className="meter-bar"><i style={{ width: `${Math.min(100, ratio * 100)}%` }} /></div>
                      <span>{hoursNum(w.work)} / {st.maxHours || '—'}h</span>
                    </div>
                  </td>
                  <td className="num" data-label={t('今月の給与見込み')}>{yen(m.pay)}</td>
                  <td className="muted" data-label={t('電話番号')}>{st.phone || '—'}</td>
                  <td className={`muted clip${st.note ? '' : ' m-hide'}`} data-label={t('メモ')}>{tData(st.note)}</td>
                  <td className="row-actions">
                    <button type="button" className="icon-btn ghost" onClick={() => setModal({ staff: st })} title={t('編集')} aria-label={t('編集')}><Icon name="edit" size={16} /></button>
                    <button type="button" className="icon-btn ghost" onClick={() => remove(st)} title={t('削除')} aria-label={t('削除')}><Icon name="trash" size={16} /></button>
                  </td>
                </Reveal>
              );
            })}
            {!list.length && <tr><td colSpan={8} className="empty">{t('該当するスタッフがいません')}</td></tr>}
          </tbody>
        </table>
      </Reveal>
      {modal && <StaffModal staff={modal.staff} onClose={() => setModal(null)} />}
    </>
  );
}

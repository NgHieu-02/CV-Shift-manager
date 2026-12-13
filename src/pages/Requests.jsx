import { useState } from 'react';
import Icon from '../components/Icon';
import Reveal from '../components/Reveal';
import { Avatar, PageHeader, Segmented, STATUS } from '../components/common';
import RequestModal from '../components/RequestModal';
import { useStore } from '../store/store';
import { useRequestActions } from '../hooks/useRequestActions';
import { useAuth } from '../store/auth';
import { dayLabel, parseISO } from '../lib/time';
import { t, tData } from '../i18n';

export default function Requests() {
  const { db, staffById, posById } = useStore();
  const { setStatus } = useRequestActions();
  const { user, can } = useAuth();
  const approver = can('requests.approve');
  const [filter, setFilter] = useState(approver ? 'pending' : 'all');
  const visible = approver ? db.requests : db.requests.filter((r) => r.staffId === user.staff?.id);
  const [modal, setModal] = useState(null);

  const count = (k) => (k === 'all' ? visible.length : visible.filter((r) => r.status === k).length);
  const list = visible
    .filter((r) => filter === 'all' || r.status === filter)
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <>
      <PageHeader
        title={approver ? t('休み希望') : t('わたしの休み希望')}
        sub={approver ? t('スタッフからの休み希望を確認・承認します') : t('休み希望を出すと、店長が確認して承認します')}
        actions={<button type="button" className="btn primary" onClick={() => setModal({})}><Icon name="plus" size={16} />{t('休み希望を登録')}</button>}
      />
      <Reveal className="toolbar" delay={1}>
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[['pending', '未承認'], ['approved', '承認済み'], ['rejected', '却下'], ['all', 'すべて']].map(([value, label]) => ({ value, label: t(label), count: count(value) }))}
        />
      </Reveal>
      <Reveal className="card flush" delay={2}>
        <table className="table">
          <thead>
            <tr><th>{t('スタッフ')}</th><th>{t('希望日')}</th><th>{t('理由')}</th><th>{t('申請日')}</th><th>{t('状態')}</th><th aria-label={t('操作')} /></tr>
          </thead>
          <tbody>
            {list.map((r, i) => {
              const st = staffById.get(r.staffId);
              return (
                <Reveal as="tr" key={r.id} delay={i}>
                  <td>
                    <div className="person">
                      <Avatar staff={st} size={34} />
                      <span><strong>{st?.name || t('削除済み')}</strong><small>{tData(posById.get(st?.positionId)?.name)}</small></span>
                    </div>
                  </td>
                  <td data-label={t('希望日')}><strong>{dayLabel(parseISO(r.date))}</strong></td>
                  <td data-label={t('理由')}>{tData(r.reason) || '—'}</td>
                  <td className="muted" data-label={t('申請日')}>{r.createdAt ? dayLabel(parseISO(r.createdAt)) : '—'}</td>
                  <td data-label={t('状態')}><span className={`badge ${STATUS[r.status].cls}`}>{t(STATUS[r.status].label)}</span></td>
                  <td className="row-actions">
                    {approver && r.status !== 'approved' && <button type="button" className="btn sm ok" onClick={() => setStatus(r.id, 'approved')}><Icon name="check" size={14} />{t('承認')}</button>}
                    {approver && r.status !== 'rejected' && <button type="button" className="btn sm" onClick={() => setStatus(r.id, 'rejected')}>{t('却下|action')}</button>}
                    {(approver || r.status === 'pending') && <button type="button" className="icon-btn ghost" onClick={() => setModal({ request: r })} title={t('編集')} aria-label={t('編集')}><Icon name="edit" size={16} /></button>}
                  </td>
                </Reveal>
              );
            })}
            {!list.length && <tr><td colSpan={6} className="empty">{t('該当する休み希望はありません')}</td></tr>}
          </tbody>
        </table>
      </Reveal>
      {modal && <RequestModal request={modal.request} onClose={() => setModal(null)} />}
    </>
  );
}

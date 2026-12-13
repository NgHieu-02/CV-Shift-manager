import { useState } from 'react';
import Modal from './Modal';
import Icon from './Icon';
import { Field, STATUS } from './common';
import { useStore } from '../store/store';
import { useUI } from './ui';
import { useRequestActions } from '../hooks/useRequestActions';
import { useAuth } from '../store/auth';
import { todayISO } from '../lib/time';
import { uid } from '../lib/file';
import { t } from '../i18n';

export default function RequestModal({ request, onClose }) {
  const { db, mutate } = useStore();
  const { toast } = useUI();
  const { offerUnassign } = useRequestActions();
  const { user, can } = useAuth();
  const approver = can('requests.approve');
  const isNew = !request;
  const [f, setF] = useState(() => request ? { ...request } : {
    staffId: approver ? db.staff[0]?.id : user.staff?.id, date: todayISO(), reason: '', status: 'pending',
  });
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const save = () => {
    if (!f.date || !f.staffId) {
      toast(t('未入力の項目があります'), 'warn');
      return;
    }
    if (!approver && (f.staffId !== user.staff?.id || (request && request.status !== 'pending'))) {
      toast(t('この休み希望は変更できません'), 'warn');
      return;
    }
    if (!approver && f.date < todayISO()) {
      toast(t('過去の日付には休み希望を出せません'), 'warn');
      return;
    }
    const data = { ...f, reason: f.reason.trim(), status: approver ? f.status : 'pending' };
    if (isNew) {
      const id = uid();
      const createdAt = todayISO();
      mutate((d) => { d.requests.push({ ...data, id, createdAt }); });
    } else {
      mutate((d) => { Object.assign(d.requests.find((r) => r.id === request.id), data); });
    }
    toast(t('休み希望を保存しました'));
    onClose();
    if (data.status === 'approved') offerUnassign(data);
  };

  const remove = () => {
    mutate((d) => { d.requests = d.requests.filter((r) => r.id !== request.id); });
    toast(t('休み希望を削除しました'));
    onClose();
  };

  return (
    <Modal
      title={isNew ? t('休み希望を登録') : t('休み希望を編集')}
      onClose={onClose}
      footer={(
        <>
          {!isNew && <button type="button" className="btn ghost danger-text" onClick={remove}><Icon name="trash" size={16} />{t('削除')}</button>}
          <span className="spacer" />
          <button type="button" className="btn" onClick={onClose}>{t('キャンセル')}</button>
          <button type="button" className="btn primary" onClick={save}>{t('保存')}</button>
        </>
      )}
    >
      <div className="form-grid">
        <Field label={t('スタッフ')} className="span-2">
          <select value={f.staffId} onChange={set('staffId')} disabled={!approver}>
            {db.staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Field>
        <Field label={t('希望日')}><input type="date" value={f.date} onChange={set('date')} /></Field>
        {approver ? (
          <Field label={t('状態')}>
            <select value={f.status} onChange={set('status')}>
              {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{t(v.label)}</option>)}
            </select>
          </Field>
        ) : (
          <div className="field"><span>{t('状態')}</span><span className={`badge ${STATUS[f.status].cls}`} style={{ alignSelf: 'flex-start', marginTop: 10 }}>{t(STATUS[f.status].label)}</span></div>
        )}
        <Field label={t('理由')} className="span-2"><input value={f.reason} onChange={set('reason')} placeholder={t('例：通院')} /></Field>
      </div>
    </Modal>
  );
}

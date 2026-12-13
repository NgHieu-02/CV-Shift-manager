import { useState } from 'react';
import Modal from './Modal';
import Icon from './Icon';
import { Field } from './common';
import { useStore } from '../store/store';
import { useUI } from './ui';
import { calcShift, checkShift } from '../lib/calc';
import { span, defaultBreak, todayISO, fmtH, yen } from '../lib/time';
import { uid } from '../lib/file';
import { t, tData } from '../i18n';

const PRESETS = [
  ['仕込み', '15:00', '22:00'],
  ['通し', '16:00', '24:00'],
  ['ディナー', '17:00', '23:00'],
  ['遅番', '18:00', '01:00'],
];

/**
 * Add / edit a shift.
 * preset: { date, staffId, positionId } — staffId === null means an open shift (未割当).
 */
export default function ShiftModal({ shift, preset = {}, onClose }) {
  const { db, mutate, staffById } = useStore();
  const { toast } = useUI();
  const isNew = !shift;

  const [f, setF] = useState(() => {
    if (shift) return { ...shift };
    let staffId = preset.staffId;
    if (staffId === undefined) {
      staffId = preset.positionId
        ? db.staff.find((s) => s.positionId === preset.positionId)?.id ?? null
        : db.staff[0]?.id ?? null;
    }
    const positionId = preset.positionId || (staffId && staffById.get(staffId)?.positionId) || db.positions[0]?.id;
    const { open: start, close: end } = db.settings;
    const [s, e] = span(start, end);
    return { id: null, date: preset.date || todayISO(), staffId, positionId, start, end, break: defaultBreak(e - s), note: '' };
  });
  const [breakTouched, setBreakTouched] = useState(!isNew);

  const update = (patch) => setF((p) => {
    const n = { ...p, ...patch };
    if ('staffId' in patch && patch.staffId && isNew) n.positionId = staffById.get(patch.staffId)?.positionId || n.positionId;
    if (('start' in patch || 'end' in patch) && !breakTouched && n.start && n.end) {
      const [s, e] = span(n.start, n.end);
      n.break = defaultBreak(e - s);
    }
    return n;
  });

  const valid = f.date && f.start && f.end && f.start !== f.end && f.positionId;
  const c = valid ? calcShift(f, staffById.get(f.staffId), db.settings.nightRate) : null;
  const warnings = valid ? checkShift(f, db) : [];
  const [s, e] = valid ? span(f.start, f.end) : [0, 0];

  const save = () => {
    if (!valid) {
      toast(f.start === f.end ? t('開始と終了が同じです') : t('未入力の項目があります'), 'warn');
      return;
    }
    const data = { ...f, break: Math.max(0, Number(f.break) || 0), note: f.note.trim() };
    if (isNew) {
      const id = uid();
      mutate((d) => { d.shifts.push({ ...data, id }); });
    } else {
      mutate((d) => { Object.assign(d.shifts.find((x) => x.id === f.id), data); });
    }
    toast(isNew ? t('シフトを追加しました') : t('シフトを更新しました'));
    onClose();
  };

  const remove = () => {
    mutate((d) => { d.shifts = d.shifts.filter((x) => x.id !== f.id); });
    toast(t('シフトを削除しました'));
    onClose();
  };

  return (
    <Modal
      title={isNew ? t('シフトを追加') : t('シフトを編集')}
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
        <Field label={t('スタッフ')}>
          <select value={f.staffId ?? ''} onChange={(ev) => update({ staffId: ev.target.value || null })}>
            <option value="">{t('未割当（オープンシフト）')}</option>
            {db.positions.map((p) => {
              const list = db.staff.filter((st) => st.positionId === p.id);
              return list.length ? (
                <optgroup key={p.id} label={tData(p.name)}>
                  {list.map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
                </optgroup>
              ) : null;
            })}
          </select>
        </Field>
        <Field label={t('ポジション')}>
          <select value={f.positionId} onChange={(ev) => update({ positionId: ev.target.value })}>
            {db.positions.map((p) => <option key={p.id} value={p.id}>{tData(p.name)}</option>)}
          </select>
        </Field>
        <Field label={t('日付')} className="span-2">
          <input type="date" value={f.date} onChange={(ev) => update({ date: ev.target.value })} required />
        </Field>
        <Field label={t('開始')}>
          <input type="time" step="900" value={f.start} onChange={(ev) => update({ start: ev.target.value })} required />
        </Field>
        <Field label={t('終了')}>
          <input type="time" step="900" value={f.end} onChange={(ev) => update({ end: ev.target.value })} required />
        </Field>
        <div className="quick span-2">
          <span>{t('よく使う時間')}</span>
          {PRESETS.map(([label, a, b]) => (
            <button key={label} type="button" className="pill" onClick={() => update({ start: a, end: b })}>{t(label)} {a}–{b}</button>
          ))}
        </div>
        <Field label={t('休憩（分）')}>
          <input type="number" min="0" step="15" value={f.break} onChange={(ev) => { setBreakTouched(true); update({ break: ev.target.value }); }} />
        </Field>
        <Field label={t('メモ')}>
          <input value={f.note} placeholder={t('例：仕込み担当')} onChange={(ev) => update({ note: ev.target.value })} />
        </Field>
      </div>

      {c && (
        <div className="summary">
          <div><span>{t('拘束')}</span><strong>{fmtH(e - s)}</strong></div>
          <div><span>{t('実働')}</span><strong>{fmtH(c.work)}</strong></div>
          <div><span>{t('深夜')}</span><strong>{fmtH(c.night)}</strong></div>
          <div><span>{t('給与見込み')}</span><strong>{f.staffId ? yen(c.pay) : '—'}</strong></div>
        </div>
      )}
      {warnings.length > 0 && (
        <ul className="warn-box">
          {warnings.map((w) => (
            <li key={w.text} className={w.level}><Icon name="alert" size={15} />{w.text}</li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

import { useState } from 'react';
import Modal from './Modal';
import { Field, ColorPicker } from './common';
import { useStore } from '../store/store';
import { useUI } from './ui';
import { AVATAR_COLORS } from '../store/seed';
import { uid } from '../lib/file';
import { t, tData } from '../i18n';

export default function StaffModal({ staff, onClose }) {
  const { db, mutate } = useStore();
  const { toast } = useUI();
  const isNew = !staff;
  const [f, setF] = useState(() => staff ? { ...staff } : {
    name: '', kana: '', positionId: db.positions[1]?.id || db.positions[0]?.id, wage: 1163, maxHours: 40,
    phone: '', note: '', color: AVATAR_COLORS[db.staff.length % AVATAR_COLORS.length],
  });
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const save = () => {
    if (!f.name.trim()) {
      toast(t('名前を入力してください'), 'warn');
      return;
    }
    const data = {
      ...f,
      name: f.name.trim(),
      kana: f.kana.trim(),
      wage: Math.max(0, Number(f.wage) || 0),
      maxHours: Math.max(0, Number(f.maxHours) || 0),
      phone: f.phone.trim(),
      note: f.note.trim(),
    };
    if (isNew) {
      const id = uid();
      mutate((d) => { d.staff.push({ ...data, id }); });
    } else {
      mutate((d) => { Object.assign(d.staff.find((s) => s.id === staff.id), data); });
    }
    toast(isNew ? t('スタッフを追加しました') : t('スタッフ情報を更新しました'));
    onClose();
  };

  return (
    <Modal
      title={isNew ? t('スタッフを追加') : t('スタッフを編集')}
      onClose={onClose}
      footer={(
        <>
          <span className="spacer" />
          <button type="button" className="btn" onClick={onClose}>{t('キャンセル')}</button>
          <button type="button" className="btn primary" onClick={save}>{t('保存')}</button>
        </>
      )}
    >
      <div className="form-grid">
        <Field label={t('名前')}><input value={f.name} onChange={set('name')} placeholder={t('山田 太郎')} /></Field>
        <Field label={t('ふりがな')}><input value={f.kana} onChange={set('kana')} placeholder={t('やまだ たろう')} /></Field>
        <Field label={t('メインポジション')}>
          <select value={f.positionId} onChange={set('positionId')}>
            {db.positions.map((p) => <option key={p.id} value={p.id}>{tData(p.name)}</option>)}
          </select>
        </Field>
        <Field label={t('時給（円）')}><input type="number" min="0" step="10" value={f.wage} onChange={set('wage')} /></Field>
        <Field label={t('週の上限時間')}><input type="number" min="0" max="60" value={f.maxHours} onChange={set('maxHours')} /></Field>
        <Field label={t('電話番号')}><input type="tel" value={f.phone} onChange={set('phone')} placeholder="090-0000-0000" /></Field>
        <Field label={t('メモ')} className="span-2"><input value={f.note} onChange={set('note')} placeholder={t('例：留学生・週28時間まで')} /></Field>
        <div className="field span-2">
          <span>{t('アイコンの色')}</span>
          <ColorPicker colors={AVATAR_COLORS} value={f.color} onChange={(color) => setF((p) => ({ ...p, color }))} />
        </div>
      </div>
    </Modal>
  );
}

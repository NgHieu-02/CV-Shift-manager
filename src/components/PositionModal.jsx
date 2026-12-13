import { useState } from 'react';
import Modal from './Modal';
import Icon from './Icon';
import { Field, ColorPicker } from './common';
import { useStore } from '../store/store';
import { useUI } from './ui';
import { POSITION_COLORS } from '../store/seed';
import { uid } from '../lib/file';
import { t, tData } from '../i18n';

export default function PositionModal({ position, onClose }) {
  const { db, mutate } = useStore();
  const { toast } = useUI();
  const isNew = !position;
  const [f, setF] = useState(() => position ? { ...position } : { name: '', color: POSITION_COLORS[db.positions.length % POSITION_COLORS.length] });

  const save = () => {
    if (!f.name.trim()) {
      toast(t('名前を入力してください'), 'warn');
      return;
    }
    if (isNew) {
      const id = uid();
      mutate((d) => { d.positions.push({ ...f, name: f.name.trim(), id }); });
    } else {
      mutate((d) => { Object.assign(d.positions.find((p) => p.id === position.id), { ...f, name: f.name.trim() }); });
    }
    toast(t('ポジションを保存しました'));
    onClose();
  };

  const remove = () => {
    const used = db.staff.some((s) => s.positionId === position.id) || db.shifts.some((s) => s.positionId === position.id);
    if (used) {
      toast(t('このポジションはスタッフまたはシフトで使われているため削除できません'), 'warn');
      return;
    }
    mutate((d) => { d.positions = d.positions.filter((p) => p.id !== position.id); });
    toast(t('ポジションを削除しました'));
    onClose();
  };

  return (
    <Modal
      title={isNew ? t('ポジションを追加') : t('ポジションを編集')}
      size="sm"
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
      <div className="form-grid one">
        <Field label={t('名前')}><input value={f.name} onChange={(e) => setF((p) => ({ ...p, name: e.target.value }))} placeholder={t('例：洗い場')} /></Field>
        <div className="field">
          <span>{t('色')}</span>
          <ColorPicker colors={POSITION_COLORS} value={f.color} onChange={(color) => setF((p) => ({ ...p, color }))} />
        </div>
        <div className="field">
          <span>{t('プレビュー')}</span>
          <div className="shift static" style={{ '--c': f.color }}><b>17:00–23:00</b><span className="tag">{tData(f.name) || t('ポジション')}</span></div>
        </div>
      </div>
    </Modal>
  );
}

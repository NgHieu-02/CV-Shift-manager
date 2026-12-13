import { useRef, useState } from 'react';
import Icon from '../components/Icon';
import Reveal from '../components/Reveal';
import { Field, PageHeader } from '../components/common';
import PositionModal from '../components/PositionModal';
import { useStore } from '../store/store';
import { useUI } from '../components/ui';
import { downloadJSON } from '../lib/file';
import { todayISO } from '../lib/time';
import { t, tData } from '../i18n';

export default function Settings() {
  const { db, mutate, replace, reset } = useStore();
  const { toast, confirm } = useUI();
  const [form, setForm] = useState(() => ({ ...db.settings, nightRate: Math.round(db.settings.nightRate * 100) }));
  const [posModal, setPosModal] = useState(null);
  const fileRef = useRef(null);
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const save = (e) => {
    e.preventDefault();
    mutate((d) => {
      d.settings = {
        storeName: form.storeName.trim() || '居酒屋',
        open: form.open,
        close: form.close,
        nightRate: Math.min(100, Math.max(0, Number(form.nightRate) || 0)) / 100,
      };
    });
    toast(t('設定を保存しました'));
  };

  const importFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      replace(JSON.parse(await file.text()));
      toast(t('バックアップを読み込みました'));
    } catch {
      toast(t('ファイルを読み込めませんでした'), 'warn');
    }
  };

  const doReset = async () => {
    const ok = await confirm({ title: t('デモデータに戻す'), message: t('現在のデータはすべて削除され、デモデータに置き換わります。'), okLabel: t('リセットする'), danger: true });
    if (ok) {
      reset();
      toast(t('デモデータに戻しました'));
    }
  };

  return (
    <>
      <PageHeader title={t('設定')} sub={t('店舗情報・ポジション・データの管理')} />
      <div className="dash-grid">
        <Reveal as="form" className="card" onSubmit={save}>
          <div className="card-head"><h2>{t('店舗情報')}</h2></div>
          <div className="form-grid">
            <Field label={t('店舗名')} className="span-2"><input value={form.storeName} onChange={set('storeName')} required /></Field>
            <Field label={t('営業開始')}><input type="time" step="900" value={form.open} onChange={set('open')} /></Field>
            <Field label={t('営業終了')}><input type="time" step="900" value={form.close} onChange={set('close')} /></Field>
            <Field label={t('深夜割増率（%）')}><input type="number" min="0" max="100" value={form.nightRate} onChange={set('nightRate')} /></Field>
          </div>
          <p className="hint">{t('営業時間は新しいシフトの初期値として使われます。')}</p>
          <div className="form-actions"><button type="submit" className="btn primary">{t('保存')}</button></div>
        </Reveal>

        <Reveal className="card" delay={1}>
          <div className="card-head">
            <h2>{t('ポジション')}</h2>
            <button type="button" className="btn sm" onClick={() => setPosModal({})}><Icon name="plus" size={14} />{t('追加')}</button>
          </div>
          <ul className="list">
            {db.positions.map((p, i) => (
              <Reveal as="li" key={p.id} delay={i}>
                <div className="shift static" style={{ '--c': p.color }}><span className="tag">{tData(p.name)}</span></div>
                <span className="list-text"><small>{t('{n} 名', { n: db.staff.filter((s) => s.positionId === p.id).length })}</small></span>
                <button type="button" className="icon-btn ghost" onClick={() => setPosModal({ position: p })} title={t('編集')} aria-label={t('編集')}><Icon name="edit" size={16} /></button>
              </Reveal>
            ))}
          </ul>
        </Reveal>

        <Reveal className="card span-2" delay={2}>
          <div className="card-head"><h2>{t('データ')}</h2></div>
          <p className="muted">{t('データはこのブラウザ（localStorage）に保存されています。定期的にバックアップを取ってください。')}</p>
          <div className="form-actions left">
            <button type="button" className="btn" onClick={() => downloadJSON(`izakaya-backup-${todayISO()}.json`, db)}><Icon name="download" size={16} />{t('バックアップを書き出す')}</button>
            <button type="button" className="btn" onClick={() => fileRef.current.click()}><Icon name="upload" size={16} />{t('バックアップを読み込む')}</button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={importFile} />
            <button type="button" className="btn ghost danger-text" onClick={doReset}><Icon name="trash" size={16} />{t('デモデータに戻す')}</button>
          </div>
        </Reveal>
      </div>
      {posModal && <PositionModal position={posModal.position} onClose={() => setPosModal(null)} />}
    </>
  );
}

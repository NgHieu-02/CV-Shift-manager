import { useState } from 'react';
import Icon from '../components/Icon';
import Reveal from '../components/Reveal';
import { Avatar, Kpi, PageHeader } from '../components/common';
import { useStore } from '../store/store';
import { summarize } from '../lib/calc';
import { fmtH, monthTitle, pad, todayISO, yen } from '../lib/time';
import { t, tData } from '../i18n';
import { downloadCSV } from '../lib/file';

export default function Reports() {
  const { db, posById } = useStore();
  const [month, setMonth] = useState(() => todayISO().slice(0, 7));
  const [y, m] = month.split('-').map(Number);

  const shiftMonth = (n) => {
    const d = new Date(y, m - 1 + n, 1);
    setMonth(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`);
  };

  const monthShifts = db.shifts.filter((s) => s.staffId && s.date.startsWith(month));
  const total = summarize(monthShifts, db);
  const rows = db.staff.map((st) => {
    const list = monthShifts.filter((s) => s.staffId === st.id);
    return { st, days: new Set(list.map((s) => s.date)).size, ...summarize(list, db) };
  });
  const working = rows.filter((r) => r.count);
  const maxWork = Math.max(1, ...rows.map((r) => r.work));

  const exportCSV = () => {
    const out = [['スタッフ', 'ポジション', '出勤日数', 'シフト数', '労働時間(時間)', '深夜(時間)', '時給(円)', '給与見込み(円)'].map((h) => t(h))];
    rows.forEach((r) => out.push([r.st.name, tData(posById.get(r.st.positionId)?.name), r.days, r.count, (r.work / 60).toFixed(2), (r.night / 60).toFixed(2), r.st.wage, Math.round(r.pay)]));
    downloadCSV(`report_${month}.csv`, out);
  };

  return (
    <>
      <PageHeader
        title={t('勤怠レポート')}
        sub={t('月ごとの労働時間と人件費（見込み）')}
        actions={(
          <>
            <div className="nav-group">
              <button type="button" onClick={() => shiftMonth(-1)} aria-label={t('前の月')}><Icon name="chevL" /></button>
              <span className="today-btn static">{monthTitle(y, m)}</span>
              <button type="button" onClick={() => shiftMonth(1)} aria-label={t('次の月')}><Icon name="chevR" /></button>
            </div>
            <button type="button" className="btn" onClick={exportCSV}><Icon name="download" size={16} />CSV</button>
          </>
        )}
      />
      <div className="kpis">
        <Kpi icon="clock" label={t('総労働時間')} value={fmtH(total.work)} sub={t('{n} シフト', { n: total.count })} />
        <Kpi icon="moon" label={t('深夜労働時間')} value={fmtH(total.night)} sub={t('22:00〜5:00（割増 {n}%）', { n: Math.round(db.settings.nightRate * 100) })} delay={1} />
        <Kpi icon="yen" label={t('人件費見込み')} value={yen(total.pay)} sub={t('深夜割増を含む')} delay={2} />
        <Kpi icon="users" label={t('出勤スタッフ')} value={working.length} unit={t('人')} sub={t('1人平均 {h}', { h: fmtH(total.work / Math.max(1, working.length)) })} delay={3} />
      </div>
      <Reveal className="card flush" delay={1}>
        <table className="table">
          <thead>
            <tr><th>{t('スタッフ')}</th><th className="num">{t('出勤日数')}</th><th>{t('労働時間')}</th><th className="num">{t('深夜')}</th><th className="num">{t('時給')}</th><th className="num">{t('給与見込み')}</th></tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <Reveal as="tr" key={r.st.id} delay={i}>
                <td>
                  <div className="person">
                    <Avatar staff={r.st} size={34} />
                    <span><strong>{r.st.name}</strong><small>{tData(posById.get(r.st.positionId)?.name)}</small></span>
                  </div>
                </td>
                <td className="num" data-label={t('出勤日数')}>{t('{n}日', { n: r.days })}</td>
                <td data-label={t('労働時間')}>
                  <div className="meter">
                    <div className="meter-bar"><i style={{ width: `${(r.work / maxWork) * 100}%`, background: posById.get(r.st.positionId)?.color }} /></div>
                    <span>{fmtH(r.work)}</span>
                  </div>
                </td>
                <td className="num" data-label={t('深夜')}>{fmtH(r.night)}</td>
                <td className="num" data-label={t('時給')}>{yen(r.st.wage)}</td>
                <td className="num" data-label={t('給与見込み')}><strong>{yen(r.pay)}</strong></td>
              </Reveal>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>{t('合計')}</td>
              <td className="num" data-label={t('出勤日数')}>{t('{n}日', { n: rows.reduce((a, r) => a + r.days, 0) })}</td>
              <td data-label={t('労働時間')}>{fmtH(total.work)}</td>
              <td className="num" data-label={t('深夜')}>{fmtH(total.night)}</td>
              <td className="m-hide" />
              <td className="num" data-label={t('給与見込み')}>{yen(total.pay)}</td>
            </tr>
          </tfoot>
        </table>
      </Reveal>
    </>
  );
}

import { useState } from 'react';
import Icon from '../components/Icon';
import Reveal from '../components/Reveal';
import { Avatar, Kpi, PageHeader } from '../components/common';
import ShiftModal from '../components/ShiftModal';
import { useStore } from '../store/store';
import { useRequestActions } from '../hooks/useRequestActions';
import { summarize } from '../lib/calc';
import { byDateStart, byStart, dayLabel, fmtH, iso, longDate, pad, parseISO, span, startOfWeek, todayISO, weekDays, wd, yen, yenK } from '../lib/time';
import { sep, t, tData } from '../i18n';

export default function Dashboard() {
  const { db, staffById, posById } = useStore();
  const { setStatus } = useRequestActions();
  const [modal, setModal] = useState(null);

  const today = todayISO();
  const days = weekDays(startOfWeek(new Date()));
  const from = iso(days[0]);
  const to = iso(days[6]);
  const week = db.shifts.filter((s) => s.date >= from && s.date <= to && s.staffId);
  const ws = summarize(week, db);
  const todays = db.shifts.filter((s) => s.date === today && s.staffId).sort(byStart);
  const open = db.shifts.filter((s) => !s.staffId && s.date >= today).sort(byDateStart);
  const pending = db.requests.filter((r) => r.status === 'pending').sort((a, b) => a.date.localeCompare(b.date));
  const perDay = days.map((d) => ({ d, ...summarize(week.filter((s) => s.date === iso(d)), db) }));
  const maxPay = Math.max(1, ...perDay.map((x) => x.pay));

  // timeline scale for today
  let tFrom = 15 * 60;
  let tTo = 25 * 60;
  todays.forEach((s) => {
    const [a, b] = span(s.start, s.end);
    tFrom = Math.min(tFrom, a);
    tTo = Math.max(tTo, b);
  });
  tFrom = Math.floor(tFrom / 60) * 60;
  tTo = Math.ceil(tTo / 60) * 60;
  const pct = (m) => ((m - tFrom) / (tTo - tFrom)) * 100;
  const ticks = [];
  for (let h = tFrom; h <= tTo; h += 120) ticks.push(h);

  return (
    <>
      <PageHeader
        title={t('ダッシュボード')}
        sub={`${longDate(new Date())}${sep()}${db.settings.storeName}`}
        actions={(
          <>
            <a className="btn" href="#/schedule"><Icon name="calendar" size={16} />{t('シフト表')}</a>
            <button type="button" className="btn primary" onClick={() => setModal({ preset: { date: today } })}><Icon name="plus" size={16} />{t('シフト追加')}</button>
          </>
        )}
      />

      <div className="kpis">
        <Kpi icon="users" label={t('本日の出勤')} value={new Set(todays.map((s) => s.staffId)).size} unit={t('人')} sub={t('{n} シフト', { n: todays.length })} />
        <Kpi icon="clock" label={t('今週の労働時間')} value={fmtH(ws.work)} sub={t('{n} シフト', { n: ws.count })} delay={1} />
        <Kpi icon="yen" label={t('今週の人件費見込み')} value={yen(ws.pay)} sub={t('うち深夜 {h}', { h: fmtH(ws.night) })} delay={2} />
        <Kpi icon="ring" label={t('未割当シフト')} value={open.length} unit={t('件')} sub={open.length ? t('担当者を決めてください') : t('すべて割当済み')} delay={3} tone={open.length ? 'attn' : ''} />
      </div>

      <div className="dash-grid">
        <Reveal className="card span-2">
          <div className="card-head">
            <h2>{t('本日のシフト')}</h2>
            <span className="muted">{dayLabel(new Date())}</span>
          </div>
          {todays.length ? (
            <div className="timeline">
              <div className="tl-scale">
                {ticks.map((h) => <span key={h} style={{ left: `${pct(h)}%` }}>{pad((h / 60) % 24)}:00</span>)}
              </div>
              {todays.map((s, i) => {
                const st = staffById.get(s.staffId);
                const p = posById.get(s.positionId);
                const [a, b] = span(s.start, s.end);
                return (
                  <Reveal key={s.id} className="tl-row" delay={i}>
                    <div className="tl-name">
                      <Avatar staff={st} size={28} />
                      <span><strong>{st?.name}</strong><small>{tData(p?.name)}</small></span>
                    </div>
                    <div className="tl-track">
                      {ticks.map((h) => <i key={h} style={{ left: `${pct(h)}%` }} />)}
                      <button type="button" className="shift tl-bar" style={{ '--c': p?.color, left: `${pct(a)}%`, width: `${pct(b) - pct(a)}%` }} onClick={() => setModal({ shift: s })}>
                        <b>{s.start}–{s.end}</b>
                      </button>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          ) : <div className="empty">{t('本日のシフトはありません')}</div>}
        </Reveal>

        <Reveal className="card">
          <div className="card-head">
            <h2>{t('未割当シフト')}</h2>
            <a className="link" href="#/schedule">{t('シフト表へ')}</a>
          </div>
          {open.length ? (
            <ul className="list">
              {open.slice(0, 6).map((s, i) => {
                const p = posById.get(s.positionId);
                return (
                  <Reveal as="li" key={s.id} delay={i}>
                    <span className="pos-square" style={{ background: p?.color }} />
                    <span className="list-text">
                      <strong>{dayLabel(parseISO(s.date))} {s.start}–{s.end}</strong>
                      <small>{tData(p?.name)}</small>
                    </span>
                    <button type="button" className="btn sm" onClick={() => setModal({ shift: s })}>{t('割り当てる')}</button>
                  </Reveal>
                );
              })}
            </ul>
          ) : <div className="empty">{t('未割当シフトはありません')}</div>}
        </Reveal>

        <Reveal className="card">
          <div className="card-head">
            <h2>{t('休み希望（未承認）')}</h2>
            <a className="link" href="#/requests">{t('すべて見る')}</a>
          </div>
          {pending.length ? (
            <ul className="list">
              {pending.slice(0, 6).map((r, i) => {
                const st = staffById.get(r.staffId);
                return (
                  <Reveal as="li" key={r.id} delay={i}>
                    <Avatar staff={st} size={30} />
                    <span className="list-text">
                      <strong>{st?.name}</strong>
                      <small>{dayLabel(parseISO(r.date))}{sep()}{tData(r.reason) || t('理由なし')}</small>
                    </span>
                    <button type="button" className="icon-btn round ok" onClick={() => setStatus(r.id, 'approved')} title={t('承認')} aria-label={t('承認')}><Icon name="check" size={16} /></button>
                    <button type="button" className="icon-btn round" onClick={() => setStatus(r.id, 'rejected')} title={t('却下|action')} aria-label={t('却下|action')}><Icon name="x" size={16} /></button>
                  </Reveal>
                );
              })}
            </ul>
          ) : <div className="empty">{t('未承認の休み希望はありません')}</div>}
        </Reveal>

        <Reveal className="card span-2">
          <div className="card-head">
            <h2>{t('今週の人件費（日別）')}</h2>
            <span className="muted">{yen(ws.pay)}</span>
          </div>
          <div className="bars">
            {perDay.map((x) => (
              <div key={iso(x.d)} className={`bar-col${iso(x.d) === today ? ' is-today' : ''}`} title={`${dayLabel(x.d)} ${yen(x.pay)}${sep()}${fmtH(x.work)}`}>
                <span className="bar-val">{x.pay ? yenK(x.pay) : '–'}</span>
                <div className="bar"><div style={{ height: `${(x.pay / maxPay) * 100}%` }} /></div>
                <span className="bar-lbl">{wd(x.d.getDay())}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      {modal && <ShiftModal {...modal} onClose={() => setModal(null)} />}
    </>
  );
}

import { useState } from 'react';
import Icon from '../components/Icon';
import Reveal from '../components/Reveal';
import { Kpi, PageHeader, PosTag, STATUS } from '../components/common';
import RequestModal from '../components/RequestModal';
import { useStore } from '../store/store';
import { useAuth } from '../store/auth';
import { summarize } from '../lib/calc';
import { addDays, byDateStart, dayLabel, fmtH, hoursNum, iso, longDate, parseISO, startOfWeek, todayISO, yen } from '../lib/time';
import { sep, t, tData } from '../i18n';

/** Home page for the スタッフ role: own shifts, hours and requests only. */
export default function MyPage() {
  const { db, posById } = useStore();
  const { user } = useAuth();
  const [modal, setModal] = useState(false);
  const me = user.staff;
  const today = todayISO();
  const ws = startOfWeek(new Date());
  const from = iso(ws);
  const to = iso(addDays(ws, 6));
  const month = today.slice(0, 7);

  const mine = db.shifts.filter((s) => s.staffId === me?.id);
  const upcoming = mine.filter((s) => s.date >= today).sort(byDateStart);
  const week = summarize(mine.filter((s) => s.date >= from && s.date <= to), db);
  const monthSum = summarize(mine.filter((s) => s.date.startsWith(month)), db);
  const requests = db.requests.filter((r) => r.staffId === me?.id).sort((a, b) => b.date.localeCompare(a.date));
  const next = upcoming[0];

  return (
    <>
      <PageHeader
        title={t('{name} さん、お疲れさまです', { name: me?.name ?? '' })}
        sub={`${longDate(new Date())}${sep()}${db.settings.storeName}`}
        actions={(
          <>
            <a className="btn" href="#/schedule"><Icon name="calendar" size={16} />{t('シフト表')}</a>
            <button type="button" className="btn primary" onClick={() => setModal(true)}><Icon name="plus" size={16} />{t('休み希望を出す')}</button>
          </>
        )}
      />
      <div className="kpis">
        <Kpi icon="calendar" label={t('次のシフト')} value={next ? dayLabel(parseISO(next.date)) : '—'} sub={next ? `${next.start}–${next.end}${sep()}${tData(posById.get(next.positionId)?.name)}` : t('予定はありません')} />
        <Kpi icon="clock" label={t('今週の勤務')} value={`${hoursNum(week.work)}`} unit={`/ ${me?.maxHours || '—'}h`} sub={t('{n} シフト', { n: week.count })} delay={1} tone={me?.maxHours && week.work > me.maxHours * 60 ? 'attn' : ''} />
        <Kpi icon="yen" label={t('今月の給与見込み')} value={yen(monthSum.pay)} sub={t('{work}・深夜 {night}', { work: fmtH(monthSum.work), night: fmtH(monthSum.night) })} delay={2} />
        <Kpi icon="off" label={t('休み希望')} value={requests.filter((r) => r.status === 'pending').length} unit={t('件 未承認')} sub={t('承認済み {n} 件', { n: requests.filter((r) => r.status === 'approved').length })} delay={3} />
      </div>
      <div className="dash-grid">
        <Reveal className="card">
          <div className="card-head"><h2>{t('これからのシフト')}</h2><span className="muted">{t('{n} 件', { n: upcoming.length })}</span></div>
          {upcoming.length ? (
            <ul className="list">
              {upcoming.slice(0, 8).map((s, i) => {
                const p = posById.get(s.positionId);
                return (
                  <Reveal as="li" key={s.id} delay={i}>
                    <div className="shift static" style={{ '--c': p?.color }}><b>{s.start}–{s.end}</b></div>
                    <span className="list-text">
                      <strong>{dayLabel(parseISO(s.date))}{s.date === today && <em className="you">{t('今日')}</em>}</strong>
                      <small>{tData(p?.name)}{s.break ? `${sep()}${t('休憩 {n}分', { n: s.break })}` : ''}{s.note ? `${sep()}${tData(s.note)}` : ''}</small>
                    </span>
                  </Reveal>
                );
              })}
            </ul>
          ) : <div className="empty">{t('予定されているシフトはありません')}</div>}
        </Reveal>
        <Reveal className="card" delay={1}>
          <div className="card-head"><h2>{t('わたしの休み希望')}</h2><a className="link" href="#/requests">{t('すべて見る')}</a></div>
          {requests.length ? (
            <ul className="list">
              {requests.slice(0, 6).map((r, i) => (
                <Reveal as="li" key={r.id} delay={i}>
                  <span className="list-text">
                    <strong>{dayLabel(parseISO(r.date))}</strong>
                    <small>{tData(r.reason) || t('理由なし')}</small>
                  </span>
                  <span className={`badge ${STATUS[r.status].cls}`}>{t(STATUS[r.status].label)}</span>
                </Reveal>
              ))}
            </ul>
          ) : <div className="empty">{t('休み希望はまだありません')}</div>}
        </Reveal>
        <Reveal className="card span-2" delay={2}>
          <div className="card-head"><h2>{t('わたしの情報')}</h2></div>
          <dl className="dl wide">
            <dt>{t('ポジション')}</dt><dd><PosTag pos={posById.get(me?.positionId)} /></dd>
            <dt>{t('時給')}</dt><dd>{yen(me?.wage || 0)}</dd>
            <dt>{t('週の上限')}</dt><dd>{t('{n} 時間', { n: me?.maxHours || '—' })}</dd>
            <dt>{t('メモ')}</dt><dd>{tData(me?.note) || '—'}</dd>
          </dl>
        </Reveal>
      </div>
      {modal && <RequestModal onClose={() => setModal(false)} />}
    </>
  );
}

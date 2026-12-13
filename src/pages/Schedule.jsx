import { useMemo, useState } from 'react';
import Icon from '../components/Icon';
import Reveal from '../components/Reveal';
import Dropdown, { MenuButton } from '../components/Dropdown';
import { Avatar } from '../components/common';
import ShiftModal from '../components/ShiftModal';
import StaffModal from '../components/StaffModal';
import { useStore } from '../store/store';
import { useUI } from '../components/ui';
import { useAuth } from '../store/auth';
import { calcShift, checkShift, hasError, summarize } from '../lib/calc';
import { addDays, byDateStart, byStart, hoursNum, iso, parseISO, shortRange, startOfWeek, todayISO, weekDays, weekRangeTitle, wd, yen, yenK, fmtH } from '../lib/time';
import { sep, t, tData } from '../i18n';
import { downloadCSV, uid } from '../lib/file';

const SORTS = [
  { value: 'name', label: '名前順' },
  { value: 'hours', label: '勤務時間順' },
  { value: 'position', label: 'ポジション順' },
];

function ShiftBlock({ shift, color, label, onOpen, editable }) {
  if (!editable) {
    return (
      <div className="shift readonly" style={{ '--c': color }} title={`${shift.start}–${shift.end} ${label}${shift.note ? ' / ' + shift.note : ''}`}>
        <b>{shortRange(shift.start, shift.end)}</b>
        <span className="tag">{label}</span>
      </div>
    );
  }
  return (
    <div
      role="button"
      tabIndex={0}
      className="shift"
      style={{ '--c': color }}
      draggable
      title={`${shift.start}–${shift.end} ${label}${shift.note ? ' / ' + shift.note : ''}`}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', shift.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onClick={(e) => { e.stopPropagation(); onOpen(); }}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); onOpen(); } }}
    >
      <b>{shortRange(shift.start, shift.end)}</b>
      <span className="tag">{label}</span>
    </div>
  );
}

export default function Schedule() {
  const { db, mutate, staffById, posById } = useStore();
  const { toast, confirm } = useUI();
  const { user, can } = useAuth();
  const editable = can('schedule.edit');
  const showCost = can('cost.view');
  const myId = user.staff?.id;
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [groupBy, setGroupBy] = useState('staff');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('name');
  const [modal, setModal] = useState(null);
  const [staffModal, setStaffModal] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const [jumpOpen, setJumpOpen] = useState(false);

  const days = useMemo(() => weekDays(weekStart), [weekStart]);
  const isoDays = days.map(iso);
  const [from, to] = [isoDays[0], isoDays[6]];
  const today = todayISO();

  const weekShifts = useMemo(
    () => db.shifts.filter((s) => s.date >= from && s.date <= to && (filter === 'all' || s.positionId === filter)),
    [db.shifts, from, to, filter],
  );
  // Staff see only approved days off of others, and never the reason (privacy).
  const offs = db.requests.filter((r) => r.status !== 'rejected' && r.date >= from && r.date <= to
    && (can('requests.approve') || r.staffId === myId || r.status === 'approved'));
  const showReason = (r) => can('requests.approve') || r.staffId === myId;
  const openShifts = weekShifts.filter((s) => !s.staffId);
  const assigned = weekShifts.filter((s) => s.staffId);
  const total = summarize(assigned, db);

  // ----- rows -----
  const rows = useMemo(() => {
    if (groupBy === 'position') {
      return db.positions
        .filter((p) => filter === 'all' || p.id === filter)
        .map((p) => ({ key: p.id, kind: 'position', pos: p, shifts: assigned.filter((s) => s.positionId === p.id), offs: [], drop: { positionId: p.id } }));
    }
    const posOrder = new Map(db.positions.map((p, i) => [p.id, i]));
    const list = db.staff
      .filter((st) => filter === 'all' || st.positionId === filter || assigned.some((s) => s.staffId === st.id))
      .map((st) => {
        const shifts = assigned.filter((s) => s.staffId === st.id);
        return { key: st.id, kind: 'staff', staff: st, shifts, offs: offs.filter((r) => r.staffId === st.id), drop: { staffId: st.id }, work: summarize(shifts, db).work };
      });
    if (sort === 'hours') list.sort((a, b) => b.work - a.work);
    else if (sort === 'position') list.sort((a, b) => (posOrder.get(a.staff.positionId) ?? 99) - (posOrder.get(b.staff.positionId) ?? 99));
    else list.sort((a, b) => (a.staff.kana || a.staff.name).localeCompare(b.staff.kana || b.staff.name, 'ja'));
    if (!editable) list.sort((a, b) => (b.staff.id === myId) - (a.staff.id === myId)); // own row first for staff
    return list;
  }, [groupBy, db, filter, sort, assigned, offs, editable, myId]);

  // ----- actions -----
  const moveShift = (id, date, drop) => {
    const sh = db.shifts.find((s) => s.id === id);
    if (!sh) return;
    const next = { ...sh, date, ...drop };
    if (next.date === sh.date && next.staffId === sh.staffId && next.positionId === sh.positionId) return;
    const errors = checkShift(next, db).filter((w) => w.level === 'error');
    mutate((d) => { Object.assign(d.shifts.find((s) => s.id === id), next); });
    if (errors.length) toast(t('移動しました（注意：{msg}）', { msg: errors[0].text }), 'warn');
    else toast(next.staffId ? t('シフトを移動しました') : t('未割当シフトに移動しました'));
  };

  const autoAssign = async () => {
    const targets = db.shifts.filter((s) => !s.staffId && s.date >= from && s.date <= to).sort(byDateStart);
    if (!targets.length) {
      toast(t('この週の未割当シフトはありません'), 'warn');
      return;
    }
    const ok = await confirm({
      title: t('自動割当'),
      message: t('未割当の {n} 件を、ポジションが合い、休み・重複・週の上限時間に問題のないスタッフに割り当てます。勤務時間が少ない人を優先します。', { n: targets.length }),
      okLabel: t('割り当てる'),
    });
    if (!ok) return;
    const draft = structuredClone(db);
    const result = new Map();
    targets.forEach((t) => {
      const sh = draft.shifts.find((x) => x.id === t.id);
      const candidates = draft.staff
        .filter((st) => st.positionId === sh.positionId)
        .map((st) => ({ st, work: summarize(draft.shifts.filter((x) => x.staffId === st.id && x.date >= from && x.date <= to), draft).work }))
        .sort((a, b) => a.work - b.work);
      const pick = candidates.find(({ st }) => !hasError(checkShift({ ...sh, staffId: st.id }, draft)));
      if (pick) {
        sh.staffId = pick.st.id;
        result.set(sh.id, pick.st.id);
      }
    });
    if (result.size) mutate((d) => { d.shifts.forEach((s) => { if (result.has(s.id)) s.staffId = result.get(s.id); }); });
    const left = targets.length - result.size;
    toast(t('{n} 件を割り当てました', { n: result.size }) + (left ? t('（{n} 件は条件に合うスタッフがいません）', { n: left }) : ''), left ? 'warn' : 'ok');
  };

  const copyPrevWeek = async () => {
    const pf = iso(addDays(weekStart, -7));
    const pt = iso(addDays(weekStart, -1));
    const prev = db.shifts.filter((s) => s.date >= pf && s.date <= pt);
    if (!prev.length) {
      toast(t('前週にシフトがありません'), 'warn');
      return;
    }
    const ok = await confirm({
      title: t('前週のシフトをコピー'),
      message: t('前週の {n} 件をこの週にコピーします。同じ人・同じ日・同じ開始時刻のシフトと、休みが承認されている日はスキップします。', { n: prev.length }),
      okLabel: t('コピーする'),
    });
    if (!ok) return;
    const add = [];
    prev.forEach((s) => {
      const date = iso(addDays(parseISO(s.date), 7));
      const dup = db.shifts.some((o) => o.staffId === s.staffId && o.date === date && o.start === s.start && o.positionId === s.positionId);
      const off = s.staffId && db.requests.some((r) => r.staffId === s.staffId && r.date === date && r.status === 'approved');
      if (!dup && !off) add.push({ ...s, id: uid(), date });
    });
    mutate((d) => { d.shifts.push(...add); });
    toast(t('{n} 件のシフトをコピーしました', { n: add.length }));
  };

  const clearWeek = async () => {
    const ok = await confirm({
      title: t('この週のシフトをクリア'),
      message: t('{range} のシフト {n} 件をすべて削除します。元に戻せません。', { range: weekRangeTitle(days), n: db.shifts.filter((s) => s.date >= from && s.date <= to).length }),
      okLabel: t('削除する'),
      danger: true,
    });
    if (!ok) return;
    mutate((d) => { d.shifts = d.shifts.filter((s) => s.date < from || s.date > to); });
    toast(t('この週のシフトを削除しました'));
  };

  const exportCSV = () => {
    const rowsOut = [['日付', '曜日', 'スタッフ', 'ポジション', '開始', '終了', '休憩(分)', '実働(時間)', '深夜(時間)', '給与見込み(円)', 'メモ'].map((h) => t(h))];
    db.shifts.filter((s) => s.date >= from && s.date <= to).sort(byDateStart).forEach((s) => {
      const c = calcShift(s, staffById.get(s.staffId), db.settings.nightRate);
      rowsOut.push([s.date, wd(parseISO(s.date).getDay()), staffById.get(s.staffId)?.name || t('未割当'), tData(posById.get(s.positionId)?.name),
        s.start, s.end, s.break, (c.work / 60).toFixed(2), (c.night / 60).toFixed(2), Math.round(c.pay), tData(s.note)]);
    });
    downloadCSV(`shift_${from}.csv`, rowsOut);
  };

  // ----- render helpers -----
  const cellProps = (rowKey, date, drop) => (!editable ? { className: `sch-cell readonly${date === today ? ' today' : ''}` } : {
    className: `sch-cell${date === today ? ' today' : ''}${dropTarget === rowKey + date ? ' drop' : ''}`,
    onClick: () => setModal({ preset: { date, ...drop } }),
    onDragOver: (e) => { e.preventDefault(); if (dropTarget !== rowKey + date) setDropTarget(rowKey + date); },
    onDragLeave: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDropTarget(null); },
    onDrop: (e) => { e.preventDefault(); setDropTarget(null); moveShift(e.dataTransfer.getData('text/plain'), date, drop); },
  });
  const addHint = editable ? <span className="cell-add"><Icon name="plus" size={14} /></span> : null;

  const filterOptions = [{ value: 'all', label: t('すべてのポジション') }, ...db.positions.map((p) => ({ value: p.id, label: tData(p.name), color: p.color }))];

  return (
    <div className="schedule">
      <Reveal className="sch-toolbar">
        <div className="sch-title-wrap">
          <div className="sch-title-row">
            <div className="dd">
              <button type="button" className="sch-title" onClick={() => setJumpOpen((o) => !o)} aria-expanded={jumpOpen}>
                <h1>{weekRangeTitle(days)}</h1>
                <Icon name="chevD" size={20} />
              </button>
              {jumpOpen && (
                <div className="dd-menu jump">
                  <label className="field">
                    <span>{t('日付へ移動')}</span>
                    <input type="date" value={from} onChange={(e) => { if (e.target.value) { setWeekStart(startOfWeek(parseISO(e.target.value))); setJumpOpen(false); } }} />
                  </label>
                </div>
              )}
            </div>
            <div className="nav-group">
              <button type="button" onClick={() => setWeekStart(addDays(weekStart, -7))} aria-label={t('前の週')}><Icon name="chevL" /></button>
              <button type="button" className="today-btn" onClick={() => setWeekStart(startOfWeek(new Date()))}>{t('今日')}</button>
              <button type="button" onClick={() => setWeekStart(addDays(weekStart, 7))} aria-label={t('次の週')}><Icon name="chevR" /></button>
            </div>
          </div>
          <div className="sch-view">
            <Dropdown label={t('表示')} value={filter} options={filterOptions} onChange={setFilter} />
            <Dropdown label={t('対象')} value={groupBy} options={[{ value: 'staff', label: t('スタッフ') }, { value: 'position', label: t('ポジション') }]} onChange={setGroupBy} />
          </div>
        </div>
        <div className={`sch-actions${editable ? '' : ' readonly'}`}>
          {editable && <>
          <button type="button" className="icon-btn soft" onClick={autoAssign} title={t('未割当シフトを自動割当')} aria-label={t('自動割当')}><Icon name="sparkle" /></button>
          <button type="button" className="icon-btn" onClick={copyPrevWeek} title={t('前週のシフトをコピー')} aria-label={t('前週をコピー')}><Icon name="copy" /></button>
          <button type="button" className="icon-btn" onClick={exportCSV} title={t('CSVダウンロード')} aria-label="CSV"><Icon name="download" /></button>
          </>}
          <button type="button" className="icon-btn" onClick={() => window.print()} title={t('印刷')} aria-label={t('印刷')}><Icon name="print" /></button>
          {editable && <>
          <MenuButton
            title={t('その他')}
            items={[
              { label: t('未割当シフトを追加'), icon: 'plus', onClick: () => setModal({ preset: { date: isoDays.includes(today) ? today : from, staffId: null } }) },
              { label: t('この週のシフトをクリア'), icon: 'trash', danger: true, onClick: clearWeek },
            ]}
          />
          <button type="button" className="btn primary" onClick={() => setModal({ preset: { date: isoDays.includes(today) ? today : from } })}>
            <Icon name="plus" size={16} />{t('シフト追加')}
          </button>
          </>}
          {!editable && <span className="readonly-note"><Icon name="lock" size={15} />{t('閲覧のみ')}</span>}
        </div>
      </Reveal>

      <Reveal className="sch-stats" delay={1}>
        <span><Icon name="clock" size={15} />{t('合計')} <b>{fmtH(total.work)}</b></span>
        {showCost && <span><Icon name="yen" size={15} />{t('人件費見込み')} <b>{yen(total.pay)}</b></span>}
        <span><Icon name="users" size={15} /><b>{total.count}</b> {t('シフト')}</span>
        <span className={openShifts.length ? 'attn' : ''}><Icon name="ring" size={15} />{t('未割当')} <b>{openShifts.length}</b></span>
        {editable && <span className="hint-inline">{t('ドラッグ＆ドロップでシフトを移動できます')}</span>}
      </Reveal>

      <Reveal className="sch" delay={2}>
        <div className="sch-inner">
          {/* header */}
          <div className="sch-row sch-head">
            <div className="rowhead head">
              {groupBy === 'staff'
                ? <Dropdown value={sort} options={SORTS.map((o) => ({ ...o, label: t(o.label) }))} onChange={setSort} />
                : <span className="head-label">{t('ポジション')}</span>}
            </div>
            {days.map((d, i) => {
              const s = summarize(weekShifts.filter((x) => x.date === isoDays[i] && x.staffId), db);
              return (
                <div key={i} className={`day-head${isoDays[i] === today ? ' today' : ''}${d.getDay() === 0 ? ' sun' : d.getDay() === 6 ? ' sat' : ''}`}>
                  <span className="day-name">{wd(d.getDay())} {d.getDate()}</span>
                  {showCost
                    ? <span className="day-meta" title={`${t('人件費見込み')} ${yen(s.pay)}${sep()}${t('{n} シフト', { n: s.count })}`}>{yenK(s.pay)}</span>
                    : <span className="day-meta">{t('{n}人', { n: s.count })}</span>}
                </div>
              );
            })}
          </div>

          {/* open shifts */}
          <Reveal className="sch-row open">
            <div className="rowhead">
              <span className="open-ic"><Icon name="ring" size={18} /></span>
              <span className="rh-text">
                <strong>{t('未割当シフト')}</strong>
                <small>{t('{n} 件', { n: openShifts.length })}</small>
              </span>
              <span className="help" title={t('まだ担当者が決まっていないシフトです。スタッフの行へドラッグするか、✦ の自動割当で割り当てられます。')}><Icon name="help" size={16} /></span>
            </div>
            {isoDays.map((date) => {
              const list = openShifts.filter((s) => s.date === date).sort(byStart);
              return (
                <div key={date} {...cellProps('open', date, { staffId: null })}>
                  {list.map((s) => (
                    <ShiftBlock key={s.id} editable={editable} shift={s} color={posById.get(s.positionId)?.color} label={tData(posById.get(s.positionId)?.name)} onOpen={() => setModal({ shift: s })} />
                  ))}
                  {addHint}
                </div>
              );
            })}
          </Reveal>

          {/* people / positions */}
          {rows.length === 0 && <div className="sch-empty">{t('表示するスタッフがいません')}</div>}
          {rows.map((row, ri) => {
            const work = row.kind === 'staff' ? row.work : summarize(row.shifts, db).work;
            const max = row.staff?.maxHours;
            const over = row.kind === 'staff' && max && work > max * 60;
            return (
              <Reveal key={row.key} className={`sch-row${row.staff?.id === myId ? ' is-me' : ''}`} delay={Math.min(ri, 6)}>
                {row.kind === 'staff' && can('staff.manage') ? (
                  <button type="button" className="rowhead" onClick={() => setStaffModal(row.staff)} title={t('スタッフ情報を編集')}>
                    <Avatar staff={row.staff} size={34} />
                    <span className="rh-text">
                      <strong>{row.staff.name}</strong>
                      <small className={over ? 'over' : ''}>{hoursNum(work)} / {max || '—'}{over && <Icon name="alert" size={13} />}</small>
                    </span>
                    <Icon name="chevD" size={16} className="rh-chev" />
                  </button>
                ) : row.kind === 'staff' ? (
                  <div className="rowhead">
                    <Avatar staff={row.staff} size={34} />
                    <span className="rh-text">
                      <strong>{row.staff.name}{row.staff.id === myId && <em className="you">{t('あなた')}</em>}</strong>
                      <small className={over ? 'over' : ''}>{hoursNum(work)} / {max || '—'}</small>
                    </span>
                  </div>
                ) : (
                  <div className="rowhead">
                    <span className="pos-square" style={{ background: row.pos.color }} />
                    <span className="rh-text">
                      <strong>{tData(row.pos.name)}</strong>
                      <small>{hoursNum(work)}h / {t('{n} シフト', { n: row.shifts.length })}</small>
                    </span>
                  </div>
                )}
                {isoDays.map((date) => {
                  const dayOffs = row.offs.filter((r) => r.date === date);
                  const list = row.shifts.filter((s) => s.date === date).sort(byStart);
                  return (
                    <div key={date} {...cellProps(row.key, date, row.drop)}>
                      {dayOffs.map((r) => (
                        <a key={r.id} href="#/requests" className={`off-block ${r.status}`} onClick={(e) => e.stopPropagation()} title={showReason(r) ? tData(r.reason) : ''}>
                          <b>{r.status === 'approved' ? t('休み') : t('休み希望')}</b>
                          <span>{r.status !== 'approved' ? t('未承認') : showReason(r) ? (tData(r.reason) || t('承認済み')) : t('承認済み')}</span>
                        </a>
                      ))}
                      {list.map((s) => (
                        <ShiftBlock
                          key={s.id}
                          editable={editable}
                          shift={s}
                          color={posById.get(s.positionId)?.color}
                          label={row.kind === 'staff' ? tData(posById.get(s.positionId)?.name) : staffById.get(s.staffId)?.name}
                          onOpen={() => setModal({ shift: s })}
                        />
                      ))}
                      {addHint}
                    </div>
                  );
                })}
              </Reveal>
            );
          })}
        </div>
      </Reveal>

      <Reveal className="legend" delay={1}>
        {db.positions.map((p) => <span key={p.id}><i style={{ background: p.color }} />{tData(p.name)}</span>)}
        <span><i className="off-swatch" />{t('休み')}</span>
      </Reveal>

      {modal && <ShiftModal {...modal} onClose={() => setModal(null)} />}
      {staffModal && <StaffModal staff={staffModal} onClose={() => setStaffModal(null)} />}
    </div>
  );
}

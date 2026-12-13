'use strict';

/* ---------- Icons ---------- */
const ICONS = {
  home: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  off: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M10 14l4 4M14 14l-4 4"/>',
  chart: '<path d="M3 3v18h18"/><path d="M8 17v-6M13 17V7M18 17v-4"/>',
  settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>',
  chevU: '<path d="m18 15-6-6-6 6"/>',
  chevD: '<path d="m6 9 6 6 6-6"/>',
  print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  edit: '<path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  panel: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M16 15l-3-3 3-3"/>',
  alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  yen: '<path d="M6 3l6 8 6-8M12 11v10M7 13h10M7 17h10"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
};
const ic = (n, cls = '') =>
  `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

const $ = (s, r = document) => r.querySelector(s);

/* ---------- Constants & state ---------- */
const GROUPS = [
  { id: 'mgmt', name: 'マネジメント' },
  { id: 'hall', name: 'ホール' },
  { id: 'kitchen', name: 'キッチン' },
];
const COLORS = ['blue', 'purple', 'peach', 'yellow', 'green', 'pink'];
const STATUS = {
  pending: { label: '未承認', cls: 'b-pending' },
  approved: { label: '承認済み', cls: 'b-approved' },
  rejected: { label: '却下', cls: 'b-rejected' },
};
const WEEK_LIMIT = 40 * 60;

const state = {
  weekStart: U.startOfWeek(new Date()),
  view: 'positions',
  collapsed: {},
  search: '',
  reqFilter: 'pending',
  month: U.iso(new Date()).slice(0, 7),
};

/* ---------- Data helpers ---------- */
const db = () => Store.db;
const staffById = (id) => db().staff.find((s) => s.id === id);
const posById = (id) => db().positions.find((p) => p.id === id);
const groupOfStaff = (st) => posById(st.positionId)?.group;
const todayISO = () => U.iso(new Date());

function weekDates(start = state.weekStart) {
  return Array.from({ length: 7 }, (_, i) => U.addDays(start, i));
}

function calc(sh) {
  const [s, e] = U.span(sh.start, sh.end);
  const work = Math.max(0, e - s - (sh.break || 0));
  const night = Math.min(work, U.nightMin(s, e));
  const wage = staffById(sh.staffId)?.wage || 0;
  const pay = (work / 60) * wage + (night / 60) * wage * db().settings.nightRate;
  return { work, night, pay };
}

function sum(list) {
  return list.reduce((a, sh) => {
    const c = calc(sh);
    a.work += c.work; a.night += c.night; a.pay += c.pay; a.count += 1;
    return a;
  }, { work: 0, night: 0, pay: 0, count: 0 });
}

const shiftsBetween = (from, to) => db().shifts.filter((s) => s.date >= from && s.date <= to);
const byStart = (a, b) => U.toMin(a.start) - U.toMin(b.start);
const matchSearch = (st) => {
  const q = state.search.trim().toLowerCase();
  return !q || st.name.toLowerCase().includes(q) || (st.kana || '').includes(q);
};

function conflicts(d) {
  const w = [];
  const base = U.dayNum(d.date) * 1440;
  const [s, e] = U.span(d.start, d.end);
  db().shifts.forEach((o) => {
    if (o.id === d.id || o.staffId !== d.staffId) return;
    const ob = U.dayNum(o.date) * 1440;
    const [os, oe] = U.span(o.start, o.end);
    if (base + s < ob + oe && ob + os < base + e) {
      w.push(`${U.dayLabel(U.parse(o.date))} ${o.start}–${o.end} のシフトと重複しています`);
    }
  });
  const req = db().requests.find((r) => r.staffId === d.staffId && r.date === d.date && r.status !== 'rejected');
  if (req) w.push(req.status === 'approved' ? 'この日は休み希望が承認されています' : 'この日に未承認の休み希望があります');
  const c = calc(d);
  if (c.work > 480) w.push('1日の実働が8時間を超えています（時間外労働）');
  const ws = U.startOfWeek(U.parse(d.date));
  const week = shiftsBetween(U.iso(ws), U.iso(U.addDays(ws, 6)))
    .filter((o) => o.staffId === d.staffId && o.id !== d.id);
  const total = sum(week).work + c.work;
  if (total > WEEK_LIMIT) w.push(`この週の労働時間が40時間を超えます（${U.fmtH(total)}）`);
  return w;
}

/* ---------- UI helpers ---------- */
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `${ic('check')}<span>${U.esc(msg)}</span>`;
  $('#toasts').appendChild(el);
  setTimeout(() => el.classList.add('out'), 2400);
  setTimeout(() => el.remove(), 2800);
}

function openModal(title, body, footer, size = '') {
  const root = $('#modal');
  root.innerHTML = `
    <div class="modal-backdrop" data-action="close-modal"></div>
    <div class="modal ${size}" role="dialog" aria-modal="true" aria-label="${U.esc(title)}">
      <div class="modal-head"><h3>${U.esc(title)}</h3>
        <button class="icon-btn ghost" data-action="close-modal" aria-label="閉じる">${ic('x')}</button></div>
      <div class="modal-body">${body}</div>
      <div class="modal-foot">${footer}</div>
    </div>`;
  root.classList.add('open');
  const m = root.querySelector('.modal');
  m.querySelector('[data-role=cancel]')?.addEventListener('click', closeModal);
  setTimeout(() => m.querySelector('input, select')?.focus(), 30);
  return m;
}

function closeModal() {
  const root = $('#modal');
  root.classList.remove('open');
  root.innerHTML = '';
}

function confirmModal(title, message, okLabel, onOk) {
  const m = openModal(title, `<p class="confirm-text">${message}</p>`,
    `<span class="spacer"></span><button class="btn" data-role="cancel">キャンセル</button>
     <button class="btn danger" data-role="ok">${U.esc(okLabel)}</button>`, 'sm');
  m.querySelector('[data-role=ok]').onclick = () => { closeModal(); onOk(); };
}

const field = (label, input, cls = '') => `<label class="field ${cls}"><span>${label}</span>${input}</label>`;

function opts(items, selected) {
  return items.map(([v, l]) => `<option value="${U.esc(v)}" ${v === selected ? 'selected' : ''}>${U.esc(l)}</option>`).join('');
}

function staffOptions(selected) {
  return GROUPS.map((g) => `<optgroup label="${g.name}">${opts(
    db().staff.filter((st) => groupOfStaff(st) === g.id).map((st) => [st.id, st.name]), selected)}</optgroup>`).join('');
}

function posOptions(selected) {
  return GROUPS.map((g) => `<optgroup label="${g.name}">${opts(
    db().positions.filter((p) => p.group === g.id).map((p) => [p.id, p.name]), selected)}</optgroup>`).join('');
}

function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function downloadCSV(name, rows) {
  const cell = (v) => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = '﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n');
  download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), name);
}

const pageHead = (title, sub, actions = '') => `
  <div class="page-head">
    <div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>
    <div class="page-actions">${actions}</div>
  </div>`;

const kpi = (icon, label, value, sub = '') => `
  <div class="kpi">
    <div class="kpi-ic">${ic(icon)}</div>
    <div><span class="kpi-label">${label}</span><strong>${value}</strong>${sub ? `<small>${sub}</small>` : ''}</div>
  </div>`;

/* ---------- Pages ---------- */
function renderHome() {
  const today = todayISO();
  const days = weekDates(U.startOfWeek(new Date()));
  const isoDays = days.map(U.iso);
  const week = shiftsBetween(isoDays[0], isoDays[6]);
  const ws = sum(week);
  const todays = db().shifts.filter((s) => s.date === today).sort(byStart);
  const pending = db().requests.filter((r) => r.status === 'pending').sort((a, b) => a.date.localeCompare(b.date));
  const groupCount = (g) => todays.filter((s) => posById(s.positionId)?.group === g).length;

  // Timeline range for today
  let tFrom = 15 * 60, tTo = 26 * 60;
  todays.forEach((s) => { const [a, b] = U.span(s.start, s.end); tFrom = Math.min(tFrom, a); tTo = Math.max(tTo, b); });
  tFrom = Math.floor(tFrom / 60) * 60; tTo = Math.ceil(tTo / 60) * 60;
  const pct = (m) => ((m - tFrom) / (tTo - tFrom)) * 100;
  const hours = [];
  for (let h = tFrom; h <= tTo; h += 120) hours.push(h);

  const timeline = todays.length ? `
    <div class="timeline">
      <div class="tl-scale">${hours.map((h) => `<span style="left:${pct(h)}%">${U.pad((h / 60) % 24)}:00</span>`).join('')}</div>
      ${todays.map((s) => {
        const st = staffById(s.staffId); const p = posById(s.positionId);
        const [a, b] = U.span(s.start, s.end);
        return `<div class="tl-row">
          <div class="tl-name"><strong>${U.esc(st?.name)}</strong><small>${U.esc(p?.name)}</small></div>
          <div class="tl-track">
            ${hours.map((h) => `<i style="left:${pct(h)}%"></i>`).join('')}
            <button class="tl-bar c-${p?.color}" style="left:${pct(a)}%;width:${pct(b) - pct(a)}%"
              data-action="edit-shift" data-id="${s.id}">${s.start} – ${s.end}</button>
          </div></div>`;
      }).join('')}
    </div>` : `<div class="empty">本日のシフトはありません</div>`;

  const perDay = days.map((d, i) => ({ d, ...sum(week.filter((s) => s.date === isoDays[i])) }));
  const maxPay = Math.max(1, ...perDay.map((x) => x.pay));

  return `
    ${pageHead('ホーム', `${U.longDate(new Date())} の概要`,
      `<a class="btn" href="#/schedule">${ic('calendar')} シフト表を開く</a>
       <button class="btn primary" data-action="add-shift" data-date="${today}">${ic('plus')} シフト追加</button>`)}
    <div class="kpis">
      ${kpi('users', '本日の出勤', `${new Set(todays.map((s) => s.staffId)).size}<em>人</em>`,
        `ホール ${groupCount('hall')}・キッチン ${groupCount('kitchen')}・管理 ${groupCount('mgmt')}`)}
      ${kpi('clock', '今週の総労働時間', U.fmtH(ws.work), `${ws.count} シフト`)}
      ${kpi('yen', '今週の人件費見込み', U.yen(ws.pay), `うち深夜 ${U.fmtH(ws.night)}`)}
      ${kpi('off', '未承認の休み希望', `${pending.length}<em>件</em>`, pending.length ? '確認が必要です' : 'すべて処理済み')}
    </div>
    <div class="grid-2">
      <div class="panel span-2">
        <div class="panel-head"><h2>本日のシフト</h2><span class="muted">${U.dayLabel(new Date())}</span></div>
        ${timeline}
      </div>
      <div class="panel">
        <div class="panel-head"><h2>今週の人件費</h2><span class="muted">${U.yen(ws.pay)}</span></div>
        <div class="bars">
          ${perDay.map((x) => `
            <div class="bar-col ${U.iso(x.d) === today ? 'is-today' : ''}" title="${U.dayLabel(x.d)} ${U.yen(x.pay)} / ${U.fmtH(x.work)}">
              <span class="bar-val">${x.pay ? '¥' + Math.round(x.pay / 1000) + 'k' : '–'}</span>
              <div class="bar"><div style="height:${(x.pay / maxPay) * 100}%"></div></div>
              <span class="bar-lbl">${U.WD[x.d.getDay()]}</span>
            </div>`).join('')}
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><h2>休み希望（未承認）</h2><a class="link" href="#/requests">すべて見る</a></div>
        ${pending.length ? `<ul class="req-list">${pending.slice(0, 5).map((r) => {
          const st = staffById(r.staffId);
          return `<li>
            <div class="avatar sm">${U.esc(st?.name?.[0] || '?')}</div>
            <div class="req-text"><strong>${U.esc(st?.name)}</strong><small>${U.dayLabel(U.parse(r.date))}・${U.esc(r.reason || '理由なし')}</small></div>
            <button class="icon-btn ok" data-action="req-approve" data-id="${r.id}" title="承認">${ic('check')}</button>
            <button class="icon-btn no" data-action="req-reject" data-id="${r.id}" title="却下">${ic('x')}</button>
          </li>`;
        }).join('')}</ul>` : `<div class="empty">未承認の休み希望はありません</div>`}
      </div>
    </div>`;
}

function renderSchedule() {
  const days = weekDates();
  const isoDays = days.map(U.iso);
  const today = todayISO();
  const week = shiftsBetween(isoDays[0], isoDays[6]);
  const weekSum = sum(week);
  const offs = db().requests.filter((r) => r.status === 'approved' && r.date >= isoDays[0] && r.date <= isoDays[6]);
  const people = state.view === 'people';

  const toolbar = `
    <div class="toolbar">
      <div class="seg">
        ${[['positions', 'ポジション別'], ['people', 'スタッフ別']].map(([v, l]) =>
          `<button class="${state.view === v ? 'active' : ''}" data-action="view" data-view="${v}">${l}</button>`).join('')}
      </div>
      <div class="toolbar-right">
        <div class="week-nav">
          <button class="icon-btn ghost" data-action="week-prev" aria-label="前の週">${ic('chevL')}</button>
          <button class="week-label" data-action="week-today" title="今週に戻る">${ic('calendar')}
            ${days[0].getFullYear()}年 ${U.md(days[0])} – ${U.md(days[6])}</button>
          <button class="icon-btn ghost" data-action="week-next" aria-label="次の週">${ic('chevR')}</button>
        </div>
        <button class="icon-btn" data-action="copy-week" title="前週のシフトをコピー">${ic('copy')}</button>
        <button class="icon-btn" data-action="print" title="印刷">${ic('print')}</button>
        <button class="icon-btn" data-action="csv-week" title="CSVダウンロード">${ic('download')}</button>
        <button class="btn primary" data-action="add-shift">${ic('plus')} シフト追加</button>
      </div>
    </div>`;

  const headCells = days.map((d, i) => {
    const s = sum(week.filter((x) => x.date === isoDays[i]));
    return `<div class="sh-day ${isoDays[i] === today ? 'today' : ''} ${d.getDay() === 0 ? 'sun' : d.getDay() === 6 ? 'sat' : ''}">
      <strong>${U.dayLabel(d)}</strong><span>${U.yen(s.pay)}</span></div>`;
  }).join('');

  let body = '';
  GROUPS.forEach((g) => {
    const gShifts = week.filter((s) => posById(s.positionId)?.group === g.id);
    const gs = sum(gShifts);
    const collapsed = state.collapsed[g.id];
    body += `<div class="sh-group" data-action="toggle-group" data-group="${g.id}">
      <strong>${g.name}</strong><span>${U.fmtH(gs.work)} / ${gs.count} シフト</span>
      ${ic(collapsed ? 'chevD' : 'chevU', 'chev')}</div>`;
    if (collapsed) return;

    const rows = people
      ? db().staff.filter((st) => groupOfStaff(st) === g.id && matchSearch(st)).map((st) => ({
        title: U.esc(st.name), sub: U.esc(posById(st.positionId)?.name),
        shifts: week.filter((s) => s.staffId === st.id),
        offs: offs.filter((r) => r.staffId === st.id),
        attr: `data-staff="${st.id}"`,
        top: (s) => posById(s.positionId)?.name,
      }))
      : db().positions.filter((p) => p.group === g.id).map((p) => ({
        title: U.esc(p.name), dot: p.color,
        shifts: week.filter((s) => s.positionId === p.id && matchSearch(staffById(s.staffId) || { name: '' })),
        offs: offs.filter((r) => staffById(r.staffId)?.positionId === p.id && matchSearch(staffById(r.staffId))),
        attr: `data-pos="${p.id}"`,
        top: (s) => staffById(s.staffId)?.name,
      }));

    if (!rows.length) body += `<div class="sh-empty">該当するスタッフがいません</div>`;
    rows.forEach((row) => {
      const rs = sum(row.shifts);
      const over = people && rs.work > WEEK_LIMIT;
      body += `<div class="sh-row-head">
        <strong>${row.dot ? `<i class="dot c-${row.dot}"></i>` : ''}${row.title}</strong>
        ${row.sub ? `<small class="pos-sub">${row.sub}</small>` : ''}
        <span class="${over ? 'warn' : ''}">${over ? ic('alert') : ''}${U.fmtH(rs.work)} / ${rs.count} シフト</span>
      </div>`;
      isoDays.forEach((date) => {
        const cards = [
          ...row.offs.filter((r) => r.date === date).map((r) => `
            <div class="chip c-off" data-action="open-request" data-id="${r.id}">
              <span>${U.esc(staffById(r.staffId)?.name)}</span><b>休み</b></div>`),
          ...row.shifts.filter((s) => s.date === date).sort(byStart).map((s) => `
            <div class="chip c-${posById(s.positionId)?.color}" data-action="edit-shift" data-id="${s.id}"
              title="${U.esc(staffById(s.staffId)?.name)} ${s.start}–${s.end}${s.note ? ' / ' + U.esc(s.note) : ''}">
              <span>${U.esc(row.top(s))}</span><b>${s.start} – ${s.end}</b></div>`),
        ].join('');
        body += `<div class="sh-cell ${date === today ? 'today' : ''}" data-action="add-shift" data-date="${date}" ${row.attr}>
          ${cards}<span class="cell-add">${ic('plus')}</span></div>`;
      });
    });
  });

  return `
    ${pageHead('シフト表', `週合計 ${U.fmtH(weekSum.work)}・${weekSum.count} シフト・人件費見込み ${U.yen(weekSum.pay)}`)}
    ${toolbar}
    <div class="sched-wrap"><div class="sched">
      <div class="sh-corner"><span>${people ? 'スタッフ' : 'ポジション'}</span></div>${headCells}${body}
    </div></div>
    <p class="hint">空いているセルをクリックするとシフトを追加できます。シフトをクリックすると編集できます。</p>`;
}

function renderStaff() {
  const ws = U.startOfWeek(new Date());
  const wFrom = U.iso(ws), wTo = U.iso(U.addDays(ws, 6));
  const month = todayISO().slice(0, 7);
  const list = db().staff.filter(matchSearch);
  return `
    ${pageHead('スタッフ', `${db().staff.length} 名が登録されています`,
      `<button class="btn primary" data-action="add-staff">${ic('plus')} スタッフ追加</button>`)}
    <div class="panel flush">
      <table class="table">
        <thead><tr><th>名前</th><th>ポジション</th><th class="num">時給</th><th>電話番号</th>
          <th class="num">今週</th><th class="num">今月の給与見込み</th><th>メモ</th><th></th></tr></thead>
        <tbody>
          ${list.map((st) => {
            const p = posById(st.positionId);
            const w = sum(db().shifts.filter((s) => s.staffId === st.id && s.date >= wFrom && s.date <= wTo));
            const m = sum(db().shifts.filter((s) => s.staffId === st.id && s.date.startsWith(month)));
            return `<tr>
              <td><div class="person"><div class="avatar sm">${U.esc(st.name[0])}</div>
                <div><strong>${U.esc(st.name)}</strong><small>${U.esc(st.kana)}</small></div></div></td>
              <td data-label="ポジション"><span class="tag c-${p?.color}">${U.esc(p?.name)}</span></td>
              <td class="num" data-label="時給">${U.yen(st.wage)}</td>
              <td class="muted" data-label="電話番号">${U.esc(st.phone) || '—'}</td>
              <td class="num ${w.work > WEEK_LIMIT ? 'warn' : ''}" data-label="今週"><span>${U.fmtH(w.work)}<small> / ${w.count}回</small></span></td>
              <td class="num" data-label="今月の給与見込み">${U.yen(m.pay)}</td>
              <td class="muted clip ${st.note ? '' : 'm-hide'}" data-label="メモ">${U.esc(st.note)}</td>
              <td class="row-actions">
                <button class="icon-btn ghost" data-action="edit-staff" data-id="${st.id}" title="編集">${ic('edit')}</button>
                <button class="icon-btn ghost" data-action="del-staff" data-id="${st.id}" title="削除">${ic('trash')}</button>
              </td></tr>`;
          }).join('') || `<tr><td colspan="8" class="empty">該当するスタッフがいません</td></tr>`}
        </tbody>
      </table>
    </div>`;
}

function renderRequests() {
  const all = db().requests;
  const list = all.filter((r) => (state.reqFilter === 'all' || r.status === state.reqFilter) && matchSearch(staffById(r.staffId) || { name: '' }))
    .sort((a, b) => a.date.localeCompare(b.date));
  const count = (k) => (k === 'all' ? all.length : all.filter((r) => r.status === k).length);
  return `
    ${pageHead('休み希望', 'スタッフからの休み希望を確認・承認します',
      `<button class="btn primary" data-action="add-request">${ic('plus')} 休み希望を登録</button>`)}
    <div class="toolbar">
      <div class="seg">
        ${[['pending', '未承認'], ['approved', '承認済み'], ['rejected', '却下'], ['all', 'すべて']].map(([k, l]) =>
          `<button class="${state.reqFilter === k ? 'active' : ''}" data-action="req-filter" data-filter="${k}">${l}<em>${count(k)}</em></button>`).join('')}
      </div>
    </div>
    <div class="panel flush">
      <table class="table">
        <thead><tr><th>スタッフ</th><th>希望日</th><th>理由</th><th>申請日</th><th>状態</th><th></th></tr></thead>
        <tbody>
          ${list.map((r) => {
            const st = staffById(r.staffId);
            return `<tr>
              <td><div class="person"><div class="avatar sm">${U.esc(st?.name?.[0] || '?')}</div>
                <div><strong>${U.esc(st?.name || '削除済み')}</strong><small>${U.esc(posById(st?.positionId)?.name || '')}</small></div></div></td>
              <td data-label="希望日"><strong>${U.dayLabel(U.parse(r.date))}</strong></td>
              <td data-label="理由">${U.esc(r.reason || '—')}</td>
              <td class="muted" data-label="申請日">${r.createdAt ? U.dayLabel(U.parse(r.createdAt)) : '—'}</td>
              <td data-label="状態"><span class="badge ${STATUS[r.status].cls}">${STATUS[r.status].label}</span></td>
              <td class="row-actions">
                ${r.status !== 'approved' ? `<button class="btn sm ok" data-action="req-approve" data-id="${r.id}">${ic('check')} 承認</button>` : ''}
                ${r.status !== 'rejected' ? `<button class="btn sm" data-action="req-reject" data-id="${r.id}">却下</button>` : ''}
                <button class="icon-btn ghost" data-action="open-request" data-id="${r.id}" title="編集">${ic('edit')}</button>
              </td></tr>`;
          }).join('') || `<tr><td colspan="6" class="empty">該当する休み希望はありません</td></tr>`}
        </tbody>
      </table>
    </div>`;
}

function renderReports() {
  const [y, m] = state.month.split('-').map(Number);
  const monthShifts = db().shifts.filter((s) => s.date.startsWith(state.month));
  const total = sum(monthShifts);
  const rows = db().staff.map((st) => {
    const list = monthShifts.filter((s) => s.staffId === st.id);
    return { st, days: new Set(list.map((s) => s.date)).size, ...sum(list) };
  }).filter((r) => matchSearch(r.st));
  const maxWork = Math.max(1, ...rows.map((r) => r.work));

  return `
    ${pageHead('勤怠レポート', '月ごとの労働時間と人件費（見込み）',
      `<div class="week-nav">
         <button class="icon-btn ghost" data-action="month-prev" aria-label="前の月">${ic('chevL')}</button>
         <span class="week-label static">${ic('calendar')} ${y}年${m}月</span>
         <button class="icon-btn ghost" data-action="month-next" aria-label="次の月">${ic('chevR')}</button>
       </div>
       <button class="btn" data-action="csv-month">${ic('download')} CSV</button>`)}
    <div class="kpis">
      ${kpi('clock', '総労働時間', U.fmtH(total.work), `${total.count} シフト`)}
      ${kpi('moon', '深夜労働時間', U.fmtH(total.night), `22:00〜5:00（割増 ${Math.round(db().settings.nightRate * 100)}%）`)}
      ${kpi('yen', '人件費見込み', U.yen(total.pay), '深夜割増を含む')}
      ${kpi('users', '出勤スタッフ', `${rows.filter((r) => r.count).length}<em>人</em>`, `平均 ${U.fmtH(total.work / Math.max(1, rows.filter((r) => r.count).length))}`)}
    </div>
    <div class="panel flush">
      <table class="table">
        <thead><tr><th>スタッフ</th><th class="num">出勤日数</th><th>労働時間</th><th class="num">深夜</th>
          <th class="num">時給</th><th class="num">給与見込み</th></tr></thead>
        <tbody>
          ${rows.map((r) => `<tr>
            <td><div class="person"><div class="avatar sm">${U.esc(r.st.name[0])}</div>
              <div><strong>${U.esc(r.st.name)}</strong><small>${U.esc(posById(r.st.positionId)?.name)}</small></div></div></td>
            <td class="num" data-label="出勤日数">${r.days}日</td>
            <td data-label="労働時間"><div class="meter"><div class="meter-bar"><i class="c-${posById(r.st.positionId)?.color}" style="width:${(r.work / maxWork) * 100}%"></i></div>
              <span>${U.fmtH(r.work)}</span></div></td>
            <td class="num" data-label="深夜">${U.fmtH(r.night)}</td>
            <td class="num" data-label="時給">${U.yen(r.st.wage)}</td>
            <td class="num" data-label="給与見込み"><strong>${U.yen(r.pay)}</strong></td></tr>`).join('')}
        </tbody>
        <tfoot><tr><td>合計</td><td class="num" data-label="出勤日数">${rows.reduce((a, r) => a + r.days, 0)}日</td>
          <td data-label="労働時間">${U.fmtH(total.work)}</td><td class="num" data-label="深夜">${U.fmtH(total.night)}</td><td class="m-hide"></td>
          <td class="num" data-label="給与見込み">${U.yen(total.pay)}</td></tr></tfoot>
      </table>
    </div>`;
}

function renderSettings() {
  const s = db().settings;
  return `
    ${pageHead('設定', '店舗情報とデータの管理')}
    <div class="grid-2">
      <form class="panel" id="settings-form">
        <div class="panel-head"><h2>店舗情報</h2></div>
        <div class="form-grid">
          ${field('店舗名', `<input name="storeName" value="${U.esc(s.storeName)}" required>`, 'span-2')}
          ${field('営業開始', `<input type="time" name="open" value="${s.open}" step="900">`)}
          ${field('営業終了', `<input type="time" name="close" value="${s.close}" step="900">`)}
          ${field('深夜割増率 (%)', `<input type="number" name="nightRate" min="0" max="100" value="${Math.round(s.nightRate * 100)}">`)}
        </div>
        <p class="hint">営業時間は新しいシフトの初期値として使われます。</p>
        <div class="form-actions"><button class="btn primary" type="submit">保存</button></div>
      </form>
      <div class="panel">
        <div class="panel-head"><h2>ポジション</h2></div>
        <ul class="pos-list">
          ${db().positions.map((p) => `<li><span class="tag c-${p.color}">${U.esc(p.name)}</span>
            <small>${GROUPS.find((g) => g.id === p.group)?.name}</small>
            <small class="muted">${db().staff.filter((st) => st.positionId === p.id).length} 名</small></li>`).join('')}
        </ul>
      </div>
      <div class="panel span-2">
        <div class="panel-head"><h2>データ</h2></div>
        <p class="muted">データはこのブラウザ（localStorage）に保存されています。バックアップを定期的に取ってください。</p>
        <div class="form-actions left">
          <button class="btn" data-action="export-json">${ic('download')} バックアップを書き出す</button>
          <label class="btn">${ic('upload')} バックアップを読み込む<input type="file" accept="application/json" id="import-file" hidden></label>
          <button class="btn danger-ghost" data-action="reset">${ic('trash')} デモデータに戻す</button>
        </div>
      </div>
    </div>`;
}

/* ---------- Modals ---------- */
function shiftModal(shift, preset = {}) {
  const D = db();
  const isNew = !shift;
  const days = weekDates().map(U.iso);
  const d0 = days.includes(todayISO()) ? todayISO() : days[0];
  const draft = shift ? { ...shift } : {
    id: null, date: preset.date || d0, staffId: preset.staffId || '', positionId: preset.positionId || '',
    start: D.settings.open, end: D.settings.close, break: null, note: '',
  };
  if (!draft.staffId) draft.staffId = (D.staff.find((s) => s.positionId === draft.positionId) || D.staff[0])?.id || '';
  if (!draft.positionId) draft.positionId = staffById(draft.staffId)?.positionId || D.positions[0].id;
  if (draft.break == null) { const [s, e] = U.span(draft.start, draft.end); draft.break = U.defaultBreak(e - s); }
  let breakTouched = !isNew;

  const presets = [['早番', '15:00', '22:00'], ['通し', '16:00', '24:00'], ['遅番', '18:00', '01:00'], ['ランチ', '11:00', '15:00']];
  const body = `
    <div class="form-grid">
      ${field('スタッフ', `<select name="staffId">${staffOptions(draft.staffId)}</select>`)}
      ${field('ポジション', `<select name="positionId">${posOptions(draft.positionId)}</select>`)}
      ${field('日付', `<input type="date" name="date" value="${draft.date}" required>`, 'span-2')}
      ${field('開始', `<input type="time" name="start" value="${draft.start}" step="900" required>`)}
      ${field('終了', `<input type="time" name="end" value="${draft.end}" step="900" required>`)}
      <div class="quick span-2"><span>よく使う時間</span>
        ${presets.map(([l, s, e]) => `<button type="button" class="pill" data-role="preset" data-s="${s}" data-e="${e}">${l} ${s}–${e}</button>`).join('')}
      </div>
      ${field('休憩（分）', `<input type="number" name="break" min="0" step="15" value="${draft.break}">`)}
      ${field('メモ', `<input name="note" value="${U.esc(draft.note)}" placeholder="例：仕込み担当">`)}
    </div>
    <div class="summary" id="sh-summary"></div>
    <div id="sh-warn"></div>`;
  const footer = `${isNew ? '' : `<button class="btn danger-ghost" data-role="delete">${ic('trash')} 削除</button>`}
    <span class="spacer"></span><button class="btn" data-role="cancel">キャンセル</button>
    <button class="btn primary" data-role="save">保存</button>`;
  const m = openModal(isNew ? 'シフトを追加' : 'シフトを編集', body, footer);
  const f = (n) => m.querySelector(`[name=${n}]`);

  const read = () => ({
    ...draft, staffId: f('staffId').value, positionId: f('positionId').value, date: f('date').value,
    start: f('start').value, end: f('end').value, break: Math.max(0, Number(f('break').value) || 0), note: f('note').value.trim(),
  });

  function update() {
    const d = read();
    if (!d.start || !d.end || !d.date) return;
    if (!breakTouched) {
      const [s, e] = U.span(d.start, d.end);
      f('break').value = U.defaultBreak(e - s);
      d.break = Number(f('break').value);
    }
    const c = calc(d);
    const [s, e] = U.span(d.start, d.end);
    $('#sh-summary').innerHTML = `
      <div><span>拘束</span><strong>${U.fmtH(e - s)}</strong></div>
      <div><span>実働</span><strong>${U.fmtH(c.work)}</strong></div>
      <div><span>深夜</span><strong>${U.fmtH(c.night)}</strong></div>
      <div><span>給与見込み</span><strong>${U.yen(c.pay)}</strong></div>`;
    const w = conflicts(d);
    $('#sh-warn').innerHTML = w.length ? `<ul class="warn-box">${w.map((x) => `<li>${ic('alert')}${x}</li>`).join('')}</ul>` : '';
  }

  f('break').addEventListener('input', () => { breakTouched = true; });
  f('staffId').addEventListener('change', () => {
    const p = staffById(f('staffId').value)?.positionId;
    if (p) f('positionId').value = p;
  });
  m.addEventListener('input', update);
  m.addEventListener('change', update);
  m.querySelectorAll('[data-role=preset]').forEach((b) => b.addEventListener('click', () => {
    f('start').value = b.dataset.s; f('end').value = b.dataset.e; update();
  }));
  update();

  m.querySelector('[data-role=save]').onclick = () => {
    const d = read();
    if (!d.staffId || !d.positionId || !d.date || !d.start || !d.end) return toast('未入力の項目があります');
    if (d.start === d.end) return toast('開始と終了が同じです');
    if (isNew) D.shifts.push({ ...d, id: Store.uid() });
    else Object.assign(D.shifts.find((s) => s.id === d.id), d);
    Store.save(); closeModal(); render();
    toast(isNew ? 'シフトを追加しました' : 'シフトを更新しました');
  };
  m.querySelector('[data-role=delete]')?.addEventListener('click', () => {
    D.shifts = D.shifts.filter((s) => s.id !== draft.id);
    Store.save(); closeModal(); render(); toast('シフトを削除しました');
  });
}

function staffModal(st) {
  const isNew = !st;
  const d = st ? { ...st } : { id: null, name: '', kana: '', positionId: db().positions[3].id, wage: 1163, phone: '', note: '' };
  const body = `<div class="form-grid">
    ${field('名前', `<input name="name" value="${U.esc(d.name)}" placeholder="山田 太郎" required>`)}
    ${field('ふりがな', `<input name="kana" value="${U.esc(d.kana)}" placeholder="やまだ たろう">`)}
    ${field('ポジション', `<select name="positionId">${posOptions(d.positionId)}</select>`)}
    ${field('時給（円）', `<input type="number" name="wage" min="0" step="10" value="${d.wage}">`)}
    ${field('電話番号', `<input type="tel" name="phone" value="${U.esc(d.phone)}" placeholder="090-0000-0000">`, 'span-2')}
    ${field('メモ', `<input name="note" value="${U.esc(d.note)}" placeholder="例：留学生 週28時間まで">`, 'span-2')}
  </div>`;
  const m = openModal(isNew ? 'スタッフを追加' : 'スタッフを編集', body,
    `<span class="spacer"></span><button class="btn" data-role="cancel">キャンセル</button>
     <button class="btn primary" data-role="save">保存</button>`);
  const f = (n) => m.querySelector(`[name=${n}]`).value.trim();
  m.querySelector('[data-role=save]').onclick = () => {
    if (!f('name')) return toast('名前を入力してください');
    const data = { name: f('name'), kana: f('kana'), positionId: f('positionId'), wage: Math.max(0, Number(f('wage')) || 0), phone: f('phone'), note: f('note') };
    if (isNew) db().staff.push({ id: Store.uid(), ...data });
    else Object.assign(staffById(d.id), data);
    Store.save(); closeModal(); render();
    toast(isNew ? 'スタッフを追加しました' : 'スタッフ情報を更新しました');
  };
}

function requestModal(req) {
  const isNew = !req;
  const d = req ? { ...req } : { id: null, staffId: db().staff[0]?.id, date: todayISO(), reason: '', status: 'pending' };
  const body = `<div class="form-grid">
    ${field('スタッフ', `<select name="staffId">${staffOptions(d.staffId)}</select>`, 'span-2')}
    ${field('希望日', `<input type="date" name="date" value="${d.date}">`)}
    ${field('状態', `<select name="status">${opts(Object.entries(STATUS).map(([k, v]) => [k, v.label]), d.status)}</select>`)}
    ${field('理由', `<input name="reason" value="${U.esc(d.reason)}" placeholder="例：通院">`, 'span-2')}
  </div>`;
  const m = openModal(isNew ? '休み希望を登録' : '休み希望を編集', body,
    `${isNew ? '' : `<button class="btn danger-ghost" data-role="delete">${ic('trash')} 削除</button>`}
     <span class="spacer"></span><button class="btn" data-role="cancel">キャンセル</button>
     <button class="btn primary" data-role="save">保存</button>`);
  const f = (n) => m.querySelector(`[name=${n}]`).value.trim();
  m.querySelector('[data-role=save]').onclick = () => {
    if (!f('date')) return toast('日付を入力してください');
    const data = { staffId: f('staffId'), date: f('date'), status: f('status'), reason: f('reason') };
    let r;
    if (isNew) { r = { id: Store.uid(), createdAt: todayISO(), ...data }; db().requests.push(r); }
    else { r = db().requests.find((x) => x.id === d.id); Object.assign(r, data); }
    Store.save(); closeModal();
    if (r.status === 'approved') offerRemoveShifts(r); else render();
    toast('休み希望を保存しました');
  };
  m.querySelector('[data-role=delete]')?.addEventListener('click', () => {
    db().requests = db().requests.filter((x) => x.id !== d.id);
    Store.save(); closeModal(); render(); toast('休み希望を削除しました');
  });
}

function setRequestStatus(id, status) {
  const r = db().requests.find((x) => x.id === id);
  if (!r) return;
  r.status = status;
  Store.save();
  toast(status === 'approved' ? '休み希望を承認しました' : '休み希望を却下しました');
  if (status === 'approved') offerRemoveShifts(r); else render();
}

function offerRemoveShifts(r) {
  render();
  const clash = db().shifts.filter((s) => s.staffId === r.staffId && s.date === r.date);
  if (!clash.length) return;
  const st = staffById(r.staffId);
  confirmModal('シフトの削除', `${U.esc(st?.name)} さんは ${U.dayLabel(U.parse(r.date))} に ${clash.length} 件のシフトが入っています。削除しますか？`,
    'シフトを削除', () => {
      db().shifts = db().shifts.filter((s) => !clash.includes(s));
      Store.save(); render(); toast('シフトを削除しました');
    });
}

/* ---------- Actions (delegated clicks) ---------- */
const ACTIONS = {
  'close-modal': closeModal,
  'toggle-sidebar': () => document.body.classList.toggle('sb-collapsed'),
  'open-sidebar': () => document.body.classList.add('sb-open'),
  'close-sidebar': () => document.body.classList.remove('sb-open'),
  'week-prev': () => { state.weekStart = U.addDays(state.weekStart, -7); render(); },
  'week-next': () => { state.weekStart = U.addDays(state.weekStart, 7); render(); },
  'week-today': () => { state.weekStart = U.startOfWeek(new Date()); render(); },
  'view': (el) => { state.view = el.dataset.view; render(); },
  'toggle-group': (el) => { state.collapsed[el.dataset.group] = !state.collapsed[el.dataset.group]; render(); },
  'add-shift': (el) => shiftModal(null, { date: el.dataset.date, positionId: el.dataset.pos, staffId: el.dataset.staff }),
  'edit-shift': (el) => { const s = db().shifts.find((x) => x.id === el.dataset.id); if (s) shiftModal(s); },
  'print': () => window.print(),
  'copy-week': () => {
    const days = weekDates().map(U.iso);
    const prev = shiftsBetween(U.iso(U.addDays(state.weekStart, -7)), U.iso(U.addDays(state.weekStart, -1)));
    if (!prev.length) return toast('前週にシフトがありません');
    confirmModal('前週のシフトをコピー', `前週の ${prev.length} 件のシフトを ${U.md(state.weekStart)} の週にコピーします。同じ人・同じ日・同じ開始時刻のシフトはスキップします。`,
      'コピーする', () => {
        let n = 0;
        prev.forEach((s) => {
          const date = U.iso(U.addDays(U.parse(s.date), 7));
          if (!days.includes(date)) return;
          const offDay = db().requests.some((r) => r.staffId === s.staffId && r.date === date && r.status === 'approved');
          const dup = db().shifts.some((o) => o.staffId === s.staffId && o.date === date && o.start === s.start);
          if (offDay || dup) return;
          db().shifts.push({ ...s, id: Store.uid(), date }); n++;
        });
        Store.save(); render(); toast(`${n} 件のシフトをコピーしました`);
      });
  },
  'csv-week': () => {
    const days = weekDates().map(U.iso);
    const rows = [['日付', '曜日', 'スタッフ', 'ポジション', '開始', '終了', '休憩(分)', '実働(時間)', '深夜(時間)', '給与見込み(円)', 'メモ']];
    shiftsBetween(days[0], days[6]).sort((a, b) => a.date.localeCompare(b.date) || byStart(a, b)).forEach((s) => {
      const c = calc(s);
      rows.push([s.date, U.WD[U.parse(s.date).getDay()], staffById(s.staffId)?.name, posById(s.positionId)?.name,
        s.start, s.end, s.break, (c.work / 60).toFixed(2), (c.night / 60).toFixed(2), Math.round(c.pay), s.note]);
    });
    downloadCSV(`shift_${days[0]}.csv`, rows);
  },
  'add-staff': () => staffModal(null),
  'edit-staff': (el) => staffModal(staffById(el.dataset.id)),
  'del-staff': (el) => {
    const st = staffById(el.dataset.id);
    confirmModal('スタッフを削除', `${U.esc(st.name)} さんを削除します。この人のシフトと休み希望もすべて削除されます。`, '削除する', () => {
      const D = db();
      D.staff = D.staff.filter((s) => s.id !== st.id);
      D.shifts = D.shifts.filter((s) => s.staffId !== st.id);
      D.requests = D.requests.filter((r) => r.staffId !== st.id);
      Store.save(); render(); toast('スタッフを削除しました');
    });
  },
  'add-request': () => requestModal(null),
  'open-request': (el) => requestModal(db().requests.find((r) => r.id === el.dataset.id)),
  'req-approve': (el) => setRequestStatus(el.dataset.id, 'approved'),
  'req-reject': (el) => setRequestStatus(el.dataset.id, 'rejected'),
  'req-filter': (el) => { state.reqFilter = el.dataset.filter; render(); },
  'month-prev': () => shiftMonth(-1),
  'month-next': () => shiftMonth(1),
  'csv-month': () => {
    const rows = [['スタッフ', 'ポジション', '出勤日数', 'シフト数', '労働時間(時間)', '深夜(時間)', '時給(円)', '給与見込み(円)']];
    const ms = db().shifts.filter((s) => s.date.startsWith(state.month));
    db().staff.forEach((st) => {
      const list = ms.filter((s) => s.staffId === st.id);
      const t = sum(list);
      rows.push([st.name, posById(st.positionId)?.name, new Set(list.map((s) => s.date)).size, t.count,
        (t.work / 60).toFixed(2), (t.night / 60).toFixed(2), st.wage, Math.round(t.pay)]);
    });
    downloadCSV(`report_${state.month}.csv`, rows);
  },
  'export-json': () => download(new Blob([JSON.stringify(db(), null, 2)], { type: 'application/json' }), `hieu-izakaya-backup-${todayISO()}.json`),
  'reset': () => confirmModal('デモデータに戻す', '現在のデータはすべて削除され、デモデータに置き換わります。', 'リセットする', () => {
    Store.reset(); render(); toast('デモデータに戻しました');
  }),
};

function shiftMonth(n) {
  const [y, m] = state.month.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  state.month = `${d.getFullYear()}-${U.pad(d.getMonth() + 1)}`;
  render();
}

/* ---------- Scroll reveal (rule: every section animates in on scroll) ---------- */
const REVEAL = '.page-head, .toolbar, .kpi, .panel, .sched-wrap, .hint, .table tbody tr, .req-list li, .pos-list li';
let lastRevealRoute = null;
const revealObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => {
    let i = 0;
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.style.setProperty('--d', `${Math.min(i++ * 60, 360)}ms`);
      en.target.classList.add('in');
      revealObserver.unobserve(en.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' })
  : null;

/** Animate sections only when entering a page; re-renders on the same page show content at once. */
function setupReveal(route) {
  const animate = route !== lastRevealRoute && revealObserver &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches;
  lastRevealRoute = route;
  $('#view').querySelectorAll(REVEAL).forEach((el) => {
    el.classList.add('reveal');
    if (animate) revealObserver.observe(el); else el.classList.add('in');
  });
}

/* ---------- Router & shell ---------- */
const ROUTES = {
  home: { title: 'ホーム', icon: 'home', render: renderHome },
  schedule: { title: 'シフト表', icon: 'calendar', render: renderSchedule },
  staff: { title: 'スタッフ', icon: 'users', render: renderStaff },
  requests: { title: '休み希望', icon: 'off', render: renderRequests },
  reports: { title: '勤怠レポート', icon: 'chart', render: renderReports },
  settings: { title: '設定', icon: 'settings', render: renderSettings, bottom: true },
};

const currentRoute = () => {
  const r = location.hash.replace(/^#\/?/, '');
  return ROUTES[r] ? r : 'home';
};

function renderNav(route) {
  const pending = db().requests.filter((r) => r.status === 'pending').length;
  const item = ([key, r]) => `<a href="#/${key}" class="${key === route ? 'active' : ''}" title="${r.title}">
    ${ic(r.icon)}<span>${r.title}</span>${key === 'requests' && pending ? `<em class="count">${pending}</em>` : ''}</a>`;
  const entries = Object.entries(ROUTES);
  $('#nav-main').innerHTML = `<div class="nav-label">メニュー</div>` + entries.filter(([, r]) => !r.bottom).map(item).join('');
  $('#nav-bottom').innerHTML = entries.filter(([, r]) => r.bottom).map(item).join('');
}

function render() {
  const route = currentRoute();
  const name = db().settings.storeName;
  $('#view').innerHTML = ROUTES[route].render();
  $('#view').dataset.route = route;
  setupReveal(route);
  renderNav(route);
  $('#brand-name').textContent = name;
  $('#store-title').innerHTML = `${U.esc(name)} ${ic('chevD')}`;
  document.title = `${ROUTES[route].title} | ${name}`;

  if (route === 'settings') {
    $('#settings-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      Object.assign(db().settings, {
        storeName: fd.get('storeName').trim() || 'ヒエウ居酒屋',
        open: fd.get('open'), close: fd.get('close'),
        nightRate: Math.min(100, Math.max(0, Number(fd.get('nightRate')) || 0)) / 100,
      });
      Store.save(); render(); toast('設定を保存しました');
    });
    $('#import-file').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try { Store.replace(JSON.parse(await file.text())); render(); toast('バックアップを読み込みました'); }
      catch { toast('ファイルを読み込めませんでした'); }
    });
  }
}

function init() {
  $('.collapse-btn').innerHTML = ic('panel');
  $('.menu-btn').innerHTML = ic('menu');
  $('.search-ic').innerHTML = ic('search');
  $('#today-label').textContent = U.longDate(new Date());

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const fn = ACTIONS[el.dataset.action];
    if (fn) { e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  $('#search').addEventListener('input', (e) => { state.search = e.target.value; render(); });
  window.addEventListener('hashchange', () => { document.body.classList.remove('sb-open'); render(); window.scrollTo(0, 0); });
  render();
}

init();

'use strict';

/* Small helpers for dates, time math and formatting. Dates are local, ISO 'YYYY-MM-DD'. */
const U = {
  WD: ['日', '月', '火', '水', '木', '金', '土'],

  pad: (n) => String(n).padStart(2, '0'),

  iso(d) {
    return `${d.getFullYear()}-${U.pad(d.getMonth() + 1)}-${U.pad(d.getDate())}`;
  },

  parse(s) {
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d);
  },

  addDays(d, n) {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
  },

  /** Monday of the week containing d. */
  startOfWeek(d) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return U.addDays(x, -((x.getDay() + 6) % 7));
  },

  /** Day number (days since epoch) for an ISO date, for overlap math. */
  dayNum(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return Date.UTC(y, m - 1, d) / 864e5;
  },

  md: (d) => `${d.getMonth() + 1}/${d.getDate()}`,
  dayLabel: (d) => `${d.getMonth() + 1}/${d.getDate()}(${U.WD[d.getDay()]})`,
  longDate: (d) => `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日(${U.WD[d.getDay()]})`,

  toMin(t) {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  },

  /** [startMin, endMin] — end past midnight when end <= start. */
  span(start, end) {
    const s = U.toMin(start);
    let e = U.toMin(end);
    if (e <= s) e += 1440;
    return [s, e];
  },

  /** Minutes of [s, e] inside night hours 22:00–05:00. */
  nightMin(s, e) {
    const ov = (a, b) => Math.max(0, Math.min(e, b) - Math.max(s, a));
    return ov(0, 300) + ov(1320, 1740);
  },

  /** Statutory minimum break (労働基準法 第34条). */
  defaultBreak(min) {
    if (min > 480) return 60;
    if (min > 360) return 45;
    return 0;
  },

  fmtH(min) {
    const m = Math.round(min);
    return `${Math.floor(m / 60)}h ${m % 60}m`;
  },

  yen: (n) => '¥' + Math.round(n).toLocaleString('ja-JP'),

  esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  },
};

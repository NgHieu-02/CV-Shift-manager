// Date & time helpers. Dates are local ISO strings 'YYYY-MM-DD', times 'HH:MM'.
// Labels follow the UI language (getLang): ja is the default.
import { getLang } from '../i18n';

const WEEKDAYS = {
  ja: ['日', '月', '火', '水', '木', '金', '土'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  vi: ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'],
};
const WEEKDAYS_LONG = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  vi: ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'],
};
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_EN_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Short weekday name for getDay() index 0–6. */
export const wd = (i) => WEEKDAYS[getLang()][i];

export const pad = (n) => String(n).padStart(2, '0');

export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const parseISO = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

/** Monday of the week containing d. */
export const startOfWeek = (d) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return addDays(x, -((x.getDay() + 6) % 7));
};

export const weekDays = (start) => Array.from({ length: 7 }, (_, i) => addDays(start, i));
export const todayISO = () => iso(new Date());

/** Days since epoch, for overlap math across midnight. */
export const dayNum = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return Date.UTC(y, m - 1, d) / 864e5;
};

export const md = (d) => (getLang() === 'vi' ? `${d.getDate()}/${d.getMonth() + 1}` : `${d.getMonth() + 1}/${d.getDate()}`);

/** 12/8(火) · Tue 12/8 · T3 8/12 */
export const dayLabel = (d) => (getLang() === 'ja' ? `${md(d)}(${wd(d.getDay())})` : `${wd(d.getDay())} ${md(d)}`);

/** 2026年12月8日(火) · Tue, Dec 8, 2026 · Thứ Ba, 8/12/2026 */
export const longDate = (d) => {
  const [y, m, n, w] = [d.getFullYear(), d.getMonth(), d.getDate(), d.getDay()];
  const lang = getLang();
  if (lang === 'en') return `${WEEKDAYS.en[w]}, ${MONTHS_EN[m]} ${n}, ${y}`;
  if (lang === 'vi') return `${WEEKDAYS_LONG.vi[w]}, ${n}/${m + 1}/${y}`;
  return `${y}年${m + 1}月${n}日(${WEEKDAYS.ja[w]})`;
};

/** 2026年12月 · December 2026 · Tháng 12/2026 (m is 1–12) */
export const monthTitle = (y, m) => {
  const lang = getLang();
  if (lang === 'en') return `${MONTHS_EN_LONG[m - 1]} ${y}`;
  if (lang === 'vi') return `Tháng ${m}/${y}`;
  return `${y}年${m}月`;
};

/** Title for a 7-day week: 12月7日 – 13日, 2026 · Dec 7 – 13, 2026 · 7 – 13/12/2026 */
export const weekRangeTitle = (days) => {
  const a = days[0];
  const b = days[6];
  const same = a.getMonth() === b.getMonth();
  const lang = getLang();
  if (lang === 'en') {
    const right = same ? `${b.getDate()}` : `${MONTHS_EN[b.getMonth()]} ${b.getDate()}`;
    return `${MONTHS_EN[a.getMonth()]} ${a.getDate()} – ${right}, ${b.getFullYear()}`;
  }
  if (lang === 'vi') {
    const left = same ? `${a.getDate()}` : `${a.getDate()}/${a.getMonth() + 1}`;
    return `${left} – ${b.getDate()}/${b.getMonth() + 1}/${b.getFullYear()}`;
  }
  const right = same ? `${b.getDate()}日` : `${b.getMonth() + 1}月${b.getDate()}日`;
  return `${a.getMonth() + 1}月${a.getDate()}日 – ${right}, ${b.getFullYear()}`;
};

export const toMin = (t) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

/** [startMin, endMin]; the end moves to the next day when end <= start (e.g. 18:00–01:00). */
export const span = (start, end) => {
  const s = toMin(start);
  let e = toMin(end);
  if (e <= s) e += 1440;
  return [s, e];
};

/** Minutes of [s, e] inside night hours 22:00–05:00 (深夜). */
export const nightMin = (s, e) => {
  const ov = (a, b) => Math.max(0, Math.min(e, b) - Math.max(s, a));
  return ov(0, 300) + ov(1320, 1740);
};

/** Statutory minimum break, 労働基準法 第34条. */
export const defaultBreak = (min) => (min > 480 ? 60 : min > 360 ? 45 : 0);

/** Compact time for shift blocks, like the reference's "4p – 11p": 17:00 → 17, 17:30 → 17:30. */
export const shortTime = (t) => (t.endsWith(':00') ? String(Number(t.slice(0, 2))) : t.replace(/^0/, ''));
export const shortRange = (a, b) => `${shortTime(a)}–${shortTime(b)}`;

export const byStart = (a, b) => toMin(a.start) - toMin(b.start);
export const byDateStart = (a, b) => a.date.localeCompare(b.date) || byStart(a, b);

export const fmtH = (min) => {
  const m = Math.round(min);
  const r = m % 60;
  return r ? `${Math.floor(m / 60)}h ${r}m` : `${Math.floor(m / 60)}h`;
};

/** 29.5 style number of hours. */
export const hoursNum = (min) => Math.round((min / 60) * 10) / 10;

export const yen = (n) => '¥' + Math.round(n).toLocaleString('ja-JP');
export const yenK = (n) => (n >= 1000 ? `¥${Math.round(n / 1000)}k` : yen(n));

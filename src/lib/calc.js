// Business rules: worked time, night premium, labor cost, and shift checks.
import { t } from '../i18n';
import { span, nightMin, startOfWeek, addDays, iso, parseISO, dayNum, dayLabel, fmtH } from './time';

export const WEEK_LIMIT = 40 * 60; // 労働基準法: 40h / week

export function calcShift(sh, staff, nightRate) {
  const [s, e] = span(sh.start, sh.end);
  const work = Math.max(0, e - s - (sh.break || 0));
  const night = Math.min(work, nightMin(s, e)); // breaks are assumed outside night hours
  const wage = staff?.wage || 0;
  return { work, night, pay: (work / 60) * wage + (night / 60) * wage * nightRate };
}

export function summarize(shifts, db) {
  const staff = new Map(db.staff.map((s) => [s.id, s]));
  return shifts.reduce(
    (a, sh) => {
      const c = calcShift(sh, staff.get(sh.staffId), db.settings.nightRate);
      a.work += c.work;
      a.night += c.night;
      a.pay += c.pay;
      a.count += 1;
      return a;
    },
    { work: 0, night: 0, pay: 0, count: 0 },
  );
}

export function weekRangeOf(date) {
  const ws = startOfWeek(parseISO(date));
  return [iso(ws), iso(addDays(ws, 6))];
}

export function overlaps(a, b) {
  const [as, ae] = span(a.start, a.end);
  const [bs, be] = span(b.start, b.end);
  const ao = dayNum(a.date) * 1440;
  const bo = dayNum(b.date) * 1440;
  return ao + as < bo + be && bo + bs < ao + ae;
}

/**
 * Checks a (draft) shift against the data. Returns [{ level: 'error' | 'warn', text }].
 * 'error' = should not happen (overlap, approved day off, over the person's max hours).
 */
export function checkShift(d, db) {
  const out = [];
  if (!d.staffId) return out;
  const staff = db.staff.find((s) => s.id === d.staffId);

  db.shifts.forEach((o) => {
    if (o.id !== d.id && o.staffId === d.staffId && overlaps(o, d)) {
      out.push({ level: 'error', text: t('{date} {start}–{end} のシフトと重複しています', { date: dayLabel(parseISO(o.date)), start: o.start, end: o.end }) });
    }
  });

  const req = db.requests.find((r) => r.staffId === d.staffId && r.date === d.date && r.status !== 'rejected');
  if (req) {
    out.push(req.status === 'approved'
      ? { level: 'error', text: t('この日は休みが承認されています') }
      : { level: 'warn', text: t('この日に未承認の休み希望があります') });
  }

  const c = calcShift(d, staff, db.settings.nightRate);
  if (c.work > 480) out.push({ level: 'warn', text: t('1日の実働が8時間を超えています（時間外労働）') });

  const [from, to] = weekRangeOf(d.date);
  const others = db.shifts.filter((o) => o.staffId === d.staffId && o.id !== d.id && o.date >= from && o.date <= to);
  const total = summarize(others, db).work + c.work;
  if (staff?.maxHours && total > staff.maxHours * 60) {
    out.push({ level: 'error', text: t('週の上限 {max}h を超えます（{total}）', { max: staff.maxHours, total: fmtH(total) }) });
  } else if (total > WEEK_LIMIT) {
    out.push({ level: 'warn', text: t('週40時間を超えます（{total}）', { total: fmtH(total) }) });
  }
  return out;
}

export const hasError = (warnings) => warnings.some((w) => w.level === 'error');

import { useStore } from '../store/store';
import { useUI } from '../components/ui';
import { dayLabel, parseISO } from '../lib/time';
import { t } from '../i18n';

/** Approve / reject day-off requests. Approving offers to turn that day's shifts into open shifts. */
export function useRequestActions() {
  const { db, mutate, staffById } = useStore();
  const { toast, confirm } = useUI();

  const offerUnassign = async (req) => {
    const clash = db.shifts.filter((s) => s.staffId === req.staffId && s.date === req.date);
    if (!clash.length) return;
    const ok = await confirm({
      title: t('シフトの調整'),
      message: t('{name} さんは {date} に {n} 件のシフトが入っています。未割当シフトに戻して、ほかのスタッフに割り当てられるようにしますか？', { name: staffById.get(req.staffId)?.name, date: dayLabel(parseISO(req.date)), n: clash.length }),
      okLabel: t('未割当に戻す'),
    });
    if (!ok) return;
    const ids = new Set(clash.map((s) => s.id));
    mutate((d) => { d.shifts.forEach((s) => { if (ids.has(s.id)) s.staffId = null; }); });
    toast(t('未割当シフトに戻しました'));
  };

  const setStatus = (id, status) => {
    const req = db.requests.find((r) => r.id === id);
    if (!req) return;
    mutate((d) => { d.requests.find((r) => r.id === id).status = status; });
    toast(t(status === 'approved' ? '休み希望を承認しました' : '休み希望を却下しました'));
    if (status === 'approved') offerUnassign(req);
  };

  return { setStatus, offerUnassign };
}

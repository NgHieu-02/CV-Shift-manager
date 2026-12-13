'use strict';

/* Persistence in localStorage + demo data. All writes go through Store.save(). */
const Store = (() => {
  const KEY = 'hieu-izakaya-v1';
  const VERSION = 1;
  let db = null;

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function seed() {
    const positions = [
      { id: 'p1', name: '店長', group: 'mgmt', color: 'blue' },
      { id: 'p2', name: '副店長', group: 'mgmt', color: 'purple' },
      { id: 'p3', name: 'ホールリーダー', group: 'hall', color: 'peach' },
      { id: 'p4', name: 'ホールスタッフ', group: 'hall', color: 'yellow' },
      { id: 'p5', name: '料理長', group: 'kitchen', color: 'green' },
      { id: 'p6', name: 'キッチンスタッフ', group: 'kitchen', color: 'pink' },
    ];
    const staff = [
      { id: 's1', name: 'グエン・ヒエウ', kana: 'ぐえん ひえう', positionId: 'p1', wage: 1800, phone: '090-1234-5678', note: '' },
      { id: 's2', name: '佐藤 美咲', kana: 'さとう みさき', positionId: 'p2', wage: 1500, phone: '090-2345-6789', note: '' },
      { id: 's3', name: '田中 翔太', kana: 'たなか しょうた', positionId: 'p3', wage: 1300, phone: '080-3456-7890', note: '' },
      { id: 's4', name: '鈴木 あおい', kana: 'すずき あおい', positionId: 'p4', wage: 1150, phone: '080-4567-8901', note: '大学生' },
      { id: 's5', name: 'チャン・リン', kana: 'ちゃん りん', positionId: 'p4', wage: 1150, phone: '070-5678-9012', note: '留学生 週28時間まで' },
      { id: 's6', name: '高橋 健', kana: 'たかはし けん', positionId: 'p5', wage: 1600, phone: '090-6789-0123', note: '' },
      { id: 's7', name: '伊藤 大輔', kana: 'いとう だいすけ', positionId: 'p6', wage: 1250, phone: '080-7890-1234', note: '' },
      { id: 's8', name: '渡辺 さくら', kana: 'わたなべ さくら', positionId: 'p6', wage: 1200, phone: '070-8901-2345', note: '' },
    ];
    // Weekly pattern per person. off = weekday indexes (0 = Mon).
    const pattern = [
      { staffId: 's1', start: '16:00', end: '24:00', brk: 60, off: [1] },
      { staffId: 's2', start: '16:00', end: '24:00', brk: 60, off: [0, 3] },
      { staffId: 's3', start: '17:00', end: '01:00', brk: 60, off: [2, 3] },
      { staffId: 's4', start: '18:00', end: '23:00', brk: 0, off: [0, 1] },
      { staffId: 's5', start: '17:00', end: '22:00', brk: 0, off: [3, 4] },
      { staffId: 's6', start: '15:00', end: '23:00', brk: 60, off: [1, 2] },
      { staffId: 's7', start: '16:00', end: '24:00', brk: 60, off: [0, 4] },
      { staffId: 's8', start: '17:00', end: '23:00', brk: 0, off: [2, 6] },
    ];

    const monday = U.startOfWeek(new Date());
    const day = (w, i) => U.iso(U.addDays(monday, w * 7 + i));
    const requests = [
      { id: uid(), staffId: 's5', date: day(0, 5), reason: '日本語能力試験', status: 'approved', createdAt: day(-1, 2) },
      { id: uid(), staffId: 's7', date: day(0, 2), reason: '通院', status: 'approved', createdAt: day(-1, 4) },
      { id: uid(), staffId: 's4', date: day(1, 4), reason: 'ゼミの合宿', status: 'pending', createdAt: day(0, 0) },
      { id: uid(), staffId: 's8', date: day(1, 5), reason: '家族の用事', status: 'pending', createdAt: day(0, 1) },
      { id: uid(), staffId: 's3', date: day(0, 6), reason: '友人の結婚式', status: 'rejected', createdAt: day(-1, 1) },
    ];
    const isOff = (staffId, date) =>
      requests.some((r) => r.staffId === staffId && r.date === date && r.status === 'approved');

    const shifts = [];
    for (let w = -4; w <= 1; w++) {
      for (let i = 0; i < 7; i++) {
        pattern.forEach((p) => {
          const date = day(w, i);
          if (p.off.includes(i) || isOff(p.staffId, date)) return;
          const st = staff.find((s) => s.id === p.staffId);
          shifts.push({
            id: uid(), date, staffId: p.staffId, positionId: st.positionId,
            start: p.start, end: p.end, break: p.brk, note: '',
          });
        });
      }
    }

    return {
      version: VERSION,
      settings: { storeName: 'ヒエウ居酒屋', open: '17:00', close: '24:00', nightRate: 0.25 },
      positions, staff, shifts, requests,
    };
  }

  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch { db = null; }
    if (!db || db.version !== VERSION) { db = seed(); save(); }
  }

  function save() {
    localStorage.setItem(KEY, JSON.stringify(db));
  }

  function replace(data) {
    const ok = data && data.version === VERSION &&
      ['settings', 'positions', 'staff', 'shifts', 'requests'].every((k) => data[k]);
    if (!ok) throw new Error('invalid data');
    db = data;
    save();
  }

  load();

  return {
    get db() { return db; },
    save,
    uid,
    replace,
    reset() { db = seed(); save(); },
  };
})();

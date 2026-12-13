// Demo data, generated relative to the current week so the app always looks alive.
import { startOfWeek, addDays, iso } from '../lib/time';
import { uid } from '../lib/file';

export const VERSION = 3;

// Demo accounts (PBKDF2-SHA256, 100k iterations). Passwords are listed on the login screen for the demo:
// admin / hieu1234 (管理者), misaki / misaki1234 (店長・マネージャー), linh / linh1234, aoi / aoi12345 (スタッフ)
export function seedAccounts() {
  const at = new Date().toISOString();
  return [
    ['a1', 's1', 'admin', 'admin', '8cb93ef2c781f6c64579c599f13b14b7', '7000b91b64149773e183f29b7967a46d02cc1527c81403333307f7482542dca8'],
    ['a2', 's2', 'misaki', 'manager', '793496698f0036405554e4857584bada', '71e396da24de53acacd55ddbf32d94a42fc13ac72f61e776916f4ecc69e785d5'],
    ['a3', 's5', 'linh', 'staff', 'da56cc0dbac427d4ff6a7319014f9fd7', 'cba8b1572092d26f878c2c927e75391a705199a9b16513f4b957db871c25b8df'],
    ['a4', 's4', 'aoi', 'staff', 'c8056957b29ea4fe8f0d5f1e3ff3ac4d', 'ea0787340684da11cd63fac437305c6b5d00d002718a4dea2b65cedf50c82447'],
  ].map(([id, staffId, loginId, role, salt, hash]) => ({ id, staffId, loginId, role, salt, hash, active: true, createdAt: at, lastLoginAt: null }));
}

/** Upgrades stored data from older versions. Returns null if it cannot. */
export function migrate(d) {
  if (!d || typeof d !== 'object') return null;
  if (d.version === 1) d = { ...d, version: 2, accounts: seedAccounts().filter((a) => d.staff?.some((s) => s.id === a.staffId)) };
  // v3: the store is renamed ヒエウ居酒屋 → 居酒屋 (a name the user changed is kept).
  if (d.version === 2) {
    const storeName = d.settings?.storeName === 'ヒエウ居酒屋' ? '居酒屋' : d.settings?.storeName;
    d = { ...d, version: 3, settings: { ...d.settings, storeName } };
  }
  return d.version === VERSION ? d : null;
}

export const POSITION_COLORS = ['#7aa7dc', '#d98e8e', '#ad91d8', '#8aac3f', '#e6a65e', '#71c66d', '#5fb7b0', '#d4a72c'];
export const AVATAR_COLORS = ['#4e8a2e', '#7a5bbf', '#c0563f', '#2f7fa8', '#b7791f', '#3c8d7e', '#a64d79', '#5a6b7d', '#8b6d3f', '#476fbf'];

export function seed() {
  const positions = [
    { id: 'p_mgr', name: '店長', color: '#7aa7dc' },
    { id: 'p_hall', name: 'ホール', color: '#d98e8e' },
    { id: 'p_drink', name: 'ドリンク', color: '#ad91d8' },
    { id: 'p_host', name: '案内・レジ', color: '#8aac3f' },
    { id: 'p_kitchen', name: 'キッチン', color: '#e6a65e' },
    { id: 'p_train', name: '研修', color: '#71c66d' },
  ];

  const staff = [
    ['s1', 'グエン・ヒエウ', 'ぐえん ひえう', 'p_mgr', 1800, 40, '090-1234-5678', ''],
    ['s2', '佐藤 美咲', 'さとう みさき', 'p_hall', 1300, 40, '090-2345-6789', 'ホールリーダー'],
    ['s3', '田中 翔太', 'たなか しょうた', 'p_drink', 1250, 40, '080-3456-7890', ''],
    ['s4', '鈴木 あおい', 'すずき あおい', 'p_hall', 1150, 20, '080-4567-8901', '大学生'],
    ['s5', 'チャン・リン', 'ちゃん りん', 'p_hall', 1150, 28, '070-5678-9012', '留学生・週28時間まで'],
    ['s6', '高橋 健', 'たかはし けん', 'p_kitchen', 1600, 40, '090-6789-0123', '料理長'],
    ['s7', '伊藤 大輔', 'いとう だいすけ', 'p_kitchen', 1250, 40, '080-7890-1234', ''],
    ['s8', '渡辺 さくら', 'わたなべ さくら', 'p_host', 1150, 35, '070-8901-2345', ''],
    ['s9', '山本 蓮', 'やまもと れん', 'p_hall', 1150, 20, '090-9012-3456', '新人（研修中）'],
    ['s10', 'ファム・ミン', 'ふぁむ みん', 'p_kitchen', 1150, 28, '080-0123-4567', '留学生・週28時間まで'],
  ].map(([id, name, kana, positionId, wage, maxHours, phone, note], i) => ({
    id, name, kana, positionId, wage, maxHours, phone, note, color: AVATAR_COLORS[i % AVATAR_COLORS.length],
  }));

  // Weekly pattern. days: 0 = Mon … 6 = Sun
  const pattern = [
    ['s1', 'p_mgr', '16:00', '24:00', 60, [0, 2, 4, 5, 6]],
    ['s2', 'p_hall', '17:00', '23:00', 0, [1, 2, 4, 5, 6]],
    ['s3', 'p_drink', '17:00', '24:00', 45, [0, 1, 4, 5, 6]],
    ['s4', 'p_hall', '18:00', '22:00', 0, [4, 5, 6]],
    ['s5', 'p_hall', '17:00', '22:00', 0, [0, 2, 3, 5]],
    ['s6', 'p_kitchen', '15:00', '23:00', 60, [0, 3, 4, 5, 6]],
    ['s7', 'p_kitchen', '16:00', '24:00', 60, [1, 2, 4, 5, 6]],
    ['s8', 'p_host', '17:00', '23:00', 0, [2, 3, 4, 5, 6]],
    ['s9', 'p_train', '14:00', '18:00', 0, [0]],
    ['s9', 'p_hall', '18:00', '23:00', 0, [4, 5]],
    ['s10', 'p_kitchen', '17:00', '23:00', 0, [0, 1, 3, 5]],
  ];
  // Open shifts (no one assigned yet), current and next week only
  const openPattern = [
    ['p_kitchen', '17:00', '23:00', 0, 1],
    ['p_hall', '18:00', '23:00', 0, 4],
    ['p_drink', '17:00', '24:00', 45, 5],
    ['p_hall', '18:00', '23:00', 0, 5],
    ['p_host', '17:00', '22:00', 0, 0],
  ];

  const monday = startOfWeek(new Date());
  const day = (w, i) => iso(addDays(monday, w * 7 + i));

  const requests = [
    ['s4', day(0, 5), 'ゼミの合宿', 'approved', day(-1, 2)],
    ['s7', day(0, 2), '通院', 'approved', day(-1, 4)],
    ['s2', day(1, 4), '家族の用事', 'pending', day(0, 0)],
    ['s10', day(1, 1), '学校の試験', 'pending', day(0, 1)],
    ['s3', day(0, 6), '友人の結婚式', 'rejected', day(-1, 1)],
  ].map(([staffId, date, reason, status, createdAt]) => ({ id: uid(), staffId, date, reason, status, createdAt }));

  const isOff = (staffId, date) => requests.some((r) => r.staffId === staffId && r.date === date && r.status === 'approved');

  const shifts = [];
  for (let w = -4; w <= 1; w++) {
    pattern.forEach(([staffId, positionId, start, end, brk, days]) => {
      days.forEach((i) => {
        const date = day(w, i);
        if (!isOff(staffId, date)) shifts.push({ id: uid(), date, staffId, positionId, start, end, break: brk, note: '' });
      });
    });
    if (w >= 0) {
      openPattern.forEach(([positionId, start, end, brk, i]) => {
        shifts.push({ id: uid(), date: day(w, i), staffId: null, positionId, start, end, break: brk, note: '' });
      });
    }
  }

  return {
    version: VERSION,
    settings: { storeName: '居酒屋', open: '17:00', close: '23:00', nightRate: 0.25 },
    positions,
    staff,
    shifts,
    requests,
    accounts: seedAccounts(),
  };
}

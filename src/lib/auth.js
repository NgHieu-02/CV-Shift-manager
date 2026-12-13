// Roles and permissions. The UI asks can(perm); never check role names directly in pages.

export const ROLES = {
  admin: { label: '管理者', desc: 'すべての機能・設定・アカウント管理' },
  manager: { label: '店長・マネージャー', desc: 'シフト編集・スタッフ管理・休み希望の承認・レポート' },
  staff: { label: 'スタッフ', desc: 'シフトの閲覧・自分の休み希望の提出' },
};

const PERMISSIONS = {
  admin: ['schedule.edit', 'staff.manage', 'requests.approve', 'reports.view', 'cost.view', 'settings.manage', 'accounts.manage'],
  manager: ['schedule.edit', 'staff.manage', 'requests.approve', 'reports.view', 'cost.view'],
  staff: [],
};

export const can = (role, perm) => !perm || (PERMISSIONS[role] || []).includes(perm);

/** Permission needed to open each route (null = any signed-in user). */
export const ROUTE_PERMISSION = {
  home: null,
  schedule: null,
  staff: 'staff.manage',
  requests: null,
  reports: 'reports.view',
  settings: 'settings.manage',
  accounts: 'accounts.manage',
  account: null,
};

export const MAX_ATTEMPTS = 5;
export const LOCK_MINUTES = 5;
export const SESSION_HOURS = { remember: 24 * 30, normal: 12 };

import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { Avatar } from './common';
import { useStore } from '../store/store';
import { useAuth } from '../store/auth';
import { ROLES, ROUTE_PERMISSION } from '../lib/auth';
import { longDate } from '../lib/time';
import { sep, t } from '../i18n';
import Prefs from './Prefs';

export const NAV = [
  { key: 'home', label: 'ダッシュボード', staffLabel: 'マイページ', icon: 'grid' },
  { key: 'schedule', label: 'シフト表', icon: 'calendar' },
  { key: 'staff', label: 'スタッフ', icon: 'users' },
  { key: 'requests', label: '休み希望', icon: 'off' },
  { key: 'reports', label: 'レポート', icon: 'chart' },
  { key: 'accounts', label: 'アカウント', icon: 'shield' },
  { key: 'settings', label: '設定', icon: 'settings' },
];

function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  return (
    <div className="dd user-menu" ref={ref}>
      <button type="button" className="me" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open}>
        <Avatar staff={user.staff} size={32} />
        <span className="me-text"><strong>{user.staff?.name}</strong><small>{t(ROLES[user.role].label)}</small></span>
        <Icon name="chevD" size={16} className="muted" />
      </button>
      {open && (
        <ul className="dd-menu right" role="menu">
          <li className="menu-head">
            <strong>{user.staff?.name}</strong>
            <small>{user.account.loginId}{sep()}{t(ROLES[user.role].label)}</small>
          </li>
          <li><a role="menuitem" href="#/account" onClick={() => setOpen(false)}><Icon name="user" size={16} /><span>{t('マイアカウント')}</span></a></li>
          <li><button type="button" role="menuitem" className="danger" onClick={logout}><Icon name="logout" size={16} /><span>{t('ログアウト')}</span></button></li>
        </ul>
      )}
    </div>
  );
}

export default function Layout({ route, children }) {
  const { db } = useStore();
  const { can } = useAuth();
  const [open, setOpen] = useState(false);
  const pending = db.requests.filter((r) => r.status === 'pending').length;
  const isStaff = !can('cost.view');
  const items = NAV.filter((n) => can(ROUTE_PERMISSION[n.key]));

  useEffect(() => setOpen(false), [route]);
  useEffect(() => {
    document.body.classList.toggle('nav-open', open);
  }, [open]);

  return (
    <div className="shell">
      <header className="topnav">
        <button type="button" className="icon-btn ghost nav-toggle" onClick={() => setOpen((o) => !o)} aria-label={t('メニュー')} aria-expanded={open}>
          <Icon name={open ? 'x' : 'menu'} />
        </button>
        <a href="#/home" className="logo">
          <span className="logo-mark">居</span>
          <span className="logo-text">{db.settings.storeName}</span>
        </a>
        <nav className={`nav${open ? ' open' : ''}`} aria-label={t('メインメニュー')}>
          {items.map((n) => (
            <a key={n.key} href={`#/${n.key}`} className={route === n.key ? 'active' : ''} aria-current={route === n.key ? 'page' : undefined}>
              <Icon name={n.icon} />
              <span>{t(isStaff && n.staffLabel ? n.staffLabel : n.label)}</span>
              {n.key === 'requests' && pending > 0 && can('requests.approve') && <em className="count-badge">{pending}</em>}
            </a>
          ))}
          <a href="#/account" className={`nav-account${route === 'account' ? ' active' : ''}`}><Icon name="user" /><span>{t('マイアカウント')}</span></a>
        </nav>
        <div className="topnav-right">
          <span className="today">{longDate(new Date())}</span>
          <Prefs />
          <UserMenu />
        </div>
      </header>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <main className="page">{children}</main>
    </div>
  );
}

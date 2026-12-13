import { useEffect } from 'react';
import { StoreProvider, useStore } from './store/store';
import { AuthProvider, useAuth } from './store/auth';
import { UIProvider } from './components/ui';
import Layout, { NAV } from './components/Layout';
import Icon from './components/Icon';
import Reveal from './components/Reveal';
import { useHashRoute } from './hooks/useHashRoute';
import { ROUTE_PERMISSION } from './lib/auth';
import { LangProvider, t } from './i18n';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MyPage from './pages/MyPage';
import Schedule from './pages/Schedule';
import Staff from './pages/Staff';
import Requests from './pages/Requests';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Accounts from './pages/Accounts';
import Account from './pages/Account';

const PAGES = {
  home: Dashboard, schedule: Schedule, staff: Staff, requests: Requests, reports: Reports,
  settings: Settings, accounts: Accounts, account: Account,
};
const TITLES = { ...Object.fromEntries(NAV.map((n) => [n.key, n.label])), account: 'マイアカウント' };
// TITLES hold Japanese source text; translate with t() when shown.

function Forbidden() {
  return (
    <Reveal className="card forbidden">
      <span className="forbidden-ic"><Icon name="lock" size={28} /></span>
      <h1>{t('アクセス権限がありません')}</h1>
      <p className="muted">{t('このページを開く権限がありません。必要な場合は管理者に連絡してください。')}</p>
      <a className="btn primary" href="#/home">{t('ホームに戻る')}</a>
    </Reveal>
  );
}

function Shell() {
  const { db } = useStore();
  const { user, can } = useAuth();
  const raw = useHashRoute();
  const route = PAGES[raw] ? raw : 'home';
  const allowed = can(ROUTE_PERMISSION[route]);

  useEffect(() => {
    document.title = `${t(user ? TITLES[route] : 'ログイン')} | ${db.settings.storeName}`;
  }, [route, user, db.settings.storeName]);

  if (!user) return <Login />;

  // Staff without cost permission get their own home page.
  let Page = PAGES[route];
  if (route === 'home' && !can('cost.view')) Page = MyPage;

  return (
    <Layout route={route}>
      {/* key: each page remounts on navigation so its scroll-reveal animation plays */}
      {allowed ? <Page key={route} /> : <Forbidden key={`403-${route}`} />}
    </Layout>
  );
}

export default function App() {
  return (
    <LangProvider>
      <StoreProvider>
        <AuthProvider>
          <UIProvider>
            <Shell />
          </UIProvider>
        </AuthProvider>
      </StoreProvider>
    </LangProvider>
  );
}

import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Icon } from '../common/UI';

const MAIN_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/briefs/new', label: 'Create New Brief', icon: 'add_circle' },
  { to: '/briefs', label: 'Saved Briefs', icon: 'folder_open' },
  { to: '/reviews', label: 'Client Reviews', icon: 'fact_check' },
  { to: '/settings/profile', label: 'Profile', icon: 'person' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
];

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const isBriefWorkspace = Boolean(id) && location.pathname.startsWith('/briefs/');

  const BRIEF_TABS = id
    ? [
        { to: `/briefs/${id}/analysis`, label: 'AI Analysis', icon: 'auto_awesome' },
        { to: `/briefs/${id}/requirements`, label: 'Requirements', icon: 'verified' },
        { to: `/briefs/${id}/edit`, label: 'Edit Brief', icon: 'edit_document' },
        { to: `/briefs/${id}/checklist`, label: 'Deliverables', icon: 'checklist' },
        { to: `/briefs/${id}/questions`, label: 'Questions', icon: 'help' },
        { to: `/briefs/${id}/risks`, label: 'Wrong-Guess Cost', icon: 'warning' },
        { to: `/briefs/${id}/approval`, label: 'Approval Gate', icon: 'lock_open' },
        { to: `/briefs/${id}/dependencies`, label: 'Dependencies', icon: 'account_tree' },
        { to: `/briefs/${id}/changes`, label: 'Changes', icon: 'difference' },
        { to: `/projects/${id}/updates`, label: 'Updates', icon: 'update' },
        { to: `/briefs/${id}/language-bridge`, label: 'Language Bridge', icon: 'translate' },
      ]
    : [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-surface-card border-r border-outline-subtle">
      <div className="h-16 px-5 flex items-center justify-between border-b border-outline-subtle">
        <Link to="/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-headline font-extrabold text-sm">
            BC
          </div>
          <div>
            <div className="font-headline font-bold text-text-main text-base leading-tight">
              BriefCraft AI
            </div>
            <div className="text-[11px] text-text-muted font-medium">
              Brief. Verify. Build.
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-text-secondary hover:bg-surface-subtle"
          aria-label="Close navigation"
        >
          <Icon name="close" className="text-xl" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {MAIN_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/settings' || item.to === '/briefs'}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-100 ${
                isActive
                  ? 'bg-primary-container text-on-primary-container font-semibold'
                  : 'text-text-secondary hover:bg-surface-subtle hover:text-text-main'
              }`
            }
          >
            <Icon name={item.icon} className="text-[20px]" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-outline-subtle">
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-surface">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-text-main truncate">
              {user?.name || 'Freelancer'}
            </p>
            <p className="text-xs text-text-secondary truncate">
              {user?.email || 'demo@briefcraft.ai'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            className="p-1.5 rounded-lg text-text-secondary hover:bg-danger-container hover:text-danger transition-colors"
          >
            <Icon name="logout" className="text-lg" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-surface">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">{sidebarContent}</aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-deep-navy/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] z-50">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-surface-card border-b border-outline-subtle px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-outline-subtle text-text-secondary hover:bg-surface-subtle"
              aria-label="Open navigation"
            >
              <Icon name="menu" className="text-xl" />
            </button>
            <span className="text-xs font-mono text-text-muted hidden sm:inline">
              PRECISION AGREEMENT SYSTEM
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/briefs/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-hover transition-colors"
            >
              <Icon name="add" className="text-base" />
              <span>New Brief</span>
            </Link>
          </div>
        </header>

        {isBriefWorkspace && (
          <div className="bg-surface-card border-b border-outline-subtle px-4 lg:px-8 overflow-x-auto">
            <div className="flex items-center gap-1 py-2 min-w-max">
              {BRIEF_TABS.map((tab) => (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-primary-container text-on-primary-container'
                        : 'text-text-secondary hover:bg-surface-subtle hover:text-text-main'
                    }`
                  }
                >
                  <Icon name={tab.icon} className="text-sm" />
                  <span>{tab.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        )}

        <main className="flex-1 p-4 lg:p-8 max-w-[1320px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}


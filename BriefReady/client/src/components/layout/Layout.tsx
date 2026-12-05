import { useEffect, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { checkHealth } from '../../services/api';

export function Layout() {
  const [healthStatus, setHealthStatus] = useState<'checking' | 'ok' | 'error'>(
    'checking'
  );

  useEffect(() => {
    let active = true;
    checkHealth()
      .then(() => {
        if (active) setHealthStatus('ok');
      })
      .catch(() => {
        if (active) setHealthStatus('error');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="font-semibold text-lg text-slate-900">
              BriefReady
            </Link>
            <nav className="flex items-center gap-4 text-sm text-slate-600">
              <Link to="/" className="hover:text-slate-900">
                Dashboard
              </Link>
              <Link to="/projects/new" className="hover:text-slate-900">
                New Project
              </Link>
              <Link to="/projects/demo" className="hover:text-slate-900">
                Project Details
              </Link>
              <Link to="/review/demo" className="hover:text-slate-900">
                Client Review
              </Link>
            </nav>
          </div>
          <span
            className={`text-xs px-2.5 py-1 rounded-full font-medium ${
              healthStatus === 'ok'
                ? 'bg-emerald-100 text-emerald-800'
                : healthStatus === 'error'
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-slate-100 text-slate-600'
            }`}
          >
            API: {healthStatus === 'ok' ? 'Connected' : healthStatus === 'error' ? 'Offline' : 'Checking...'}
          </span>
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}


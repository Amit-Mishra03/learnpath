import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Compass, LayoutDashboard, LogOut, Menu, Settings, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getUserInitials } from '../utils/userDisplay';

export default function StudentNavbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    setAvatarError(false);
  }, [user?.avatarUrl]);

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/paths', label: 'Learning Paths', icon: Compass },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const isActive = (path) => {
    if (path === '/paths') {
      return (
        location.pathname.startsWith('/paths') ||
        location.pathname.startsWith('/topics')
      );
    }
    return location.pathname === path;
  };

  const settingsActive = location.pathname === '/settings';

  return (
    <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-[#2563EB] text-white flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              LearnPath
            </span>
          </Link>

          <nav className="hidden sm:flex items-center gap-1">
            {navItems.map(({ to, label, icon: Icon }) => {
              const active = isActive(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-50 text-[#2563EB]'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            to="/settings"
            title="Settings"
            aria-label="Settings"
            className={`inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors ${
              settingsActive
                ? 'border-blue-200 bg-blue-50 text-[#2563EB]'
                : 'border-[#E2E8F0] bg-white text-slate-600 hover:bg-slate-50 hover:text-[#2563EB]'
            }`}
          >
            <Settings className="w-4 h-4" />
          </Link>

          <Link
            to="/settings"
            title="Account & Profile Settings"
            className={`inline-flex items-center gap-2.5 rounded-full sm:rounded-xl p-0.5 sm:px-2.5 sm:py-1 transition-colors ${
              settingsActive ? 'bg-blue-50/70' : 'hover:bg-slate-50'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold overflow-hidden border shrink-0 ${
                settingsActive
                  ? 'border-[#2563EB] bg-blue-100 text-[#2563EB] ring-2 ring-[#2563EB]/20'
                  : 'border-blue-200 bg-blue-50 text-[#2563EB]'
              }`}
            >
              {user?.avatarUrl && !avatarError ? (
                <img
                  src={user.avatarUrl}
                  alt={user?.name || 'Profile avatar'}
                  onError={() => setAvatarError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{getUserInitials(user?.name)}</span>
              )}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-slate-900 leading-tight">{user?.name}</p>
              <p className="text-xs text-slate-500 leading-tight">{user?.email}</p>
            </div>
          </Link>

          <button
            type="button"
            onClick={logout}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="sm:hidden inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] p-2 text-slate-700 hover:bg-slate-50"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="sm:hidden border-t border-[#E2E8F0] bg-white px-4 py-3 space-y-2">
          <div className="pb-2 border-b border-[#E2E8F0] flex items-center gap-3">
            <div className="w-9 h-9 rounded-full border border-blue-200 bg-blue-50 text-[#2563EB] flex items-center justify-center text-xs font-bold overflow-hidden shrink-0">
              {user?.avatarUrl && !avatarError ? (
                <img
                  src={user.avatarUrl}
                  alt={user?.name || 'Profile avatar'}
                  onError={() => setAvatarError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{getUserInitials(user?.name)}</span>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
          {navItems.map(({ to, label, icon: Icon }) => {
            const active = isActive(to);
            return (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                  active ? 'bg-blue-50 text-[#2563EB]' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#EF4444] hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      )}
    </header>
  );
}

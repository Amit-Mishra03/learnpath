import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Compass, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getUserInitials } from '../utils/userDisplay';
import LogoutConfirmModal from './LogoutConfirmModal';

export default function StudentNavbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    setMobileOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  useEffect(() => {
    setAvatarError(false);
  }, [user?.avatarUrl]);

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/paths', label: 'Learning Paths', icon: Compass },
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
  const isDark =
    settingsActive ||
    location.pathname === '/dashboard' ||
    location.pathname === '/paths';

  return (
    <header
      className={`border-b sticky top-0 z-20 transition-colors ${
        isDark
          ? 'bg-[#1E1E1E] border-zinc-800 text-white'
          : 'bg-white border-[#E2E8F0] text-slate-900'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="flex items-center gap-2.5 shrink-0">
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                isDark ? 'bg-white text-zinc-900' : 'bg-[#2563EB] text-white'
              }`}
            >
              <BookOpen className="w-5 h-5" />
            </div>
            <span
              className={`text-lg font-bold tracking-tight ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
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
                    isDark
                      ? active
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
                      : active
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
            title="Account Settings"
            aria-label="Account Settings"
            className={`inline-flex items-center gap-2.5 rounded-full sm:rounded-xl p-0.5 sm:px-2.5 sm:py-1 transition-colors ${
              isDark
                ? settingsActive
                  ? 'bg-zinc-800'
                  : 'hover:bg-zinc-800/70'
                : settingsActive
                  ? 'bg-blue-50/70'
                  : 'hover:bg-slate-50'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold overflow-hidden border shrink-0 ${
                isDark
                  ? 'border-zinc-500 bg-zinc-800 text-white ring-2 ring-white/25'
                  : settingsActive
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
              <p
                className={`text-sm font-medium leading-tight ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                {user?.name}
              </p>
              <p
                className={`text-xs leading-tight ${
                  isDark ? 'text-zinc-400' : 'text-slate-500'
                }`}
              >
                {user?.email}
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setLogoutModalOpen(true)}
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
              isDark
                ? 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 hover:text-white'
                : 'border-[#E2E8F0] bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className={`sm:hidden inline-flex items-center justify-center rounded-lg border p-2 ${
              isDark
                ? 'border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                : 'border-[#E2E8F0] text-slate-700 hover:bg-slate-50'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          className={`sm:hidden border-t px-4 py-3 space-y-2 ${
            isDark
              ? 'border-zinc-800 bg-[#1E1E1E]'
              : 'border-[#E2E8F0] bg-white'
          }`}
        >
          <div
            className={`pb-2 border-b flex items-center gap-3 ${
              isDark ? 'border-zinc-800' : 'border-[#E2E8F0]'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-full border flex items-center justify-center text-xs font-bold overflow-hidden shrink-0 ${
                isDark
                  ? 'border-zinc-600 bg-zinc-800 text-white'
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
            <div className="min-w-0">
              <p
                className={`text-sm font-semibold truncate ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                {user?.name}
              </p>
              <p
                className={`text-xs truncate ${
                  isDark ? 'text-zinc-400' : 'text-slate-500'
                }`}
              >
                {user?.email}
              </p>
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
                  isDark
                    ? active
                      ? 'bg-zinc-800 text-white'
                      : 'text-zinc-300 hover:bg-zinc-800/60'
                    : active
                      ? 'bg-blue-50 text-[#2563EB]'
                      : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setLogoutModalOpen(true);
            }}
            className={`w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
              isDark
                ? 'text-red-400 hover:bg-red-950/40'
                : 'text-[#EF4444] hover:bg-red-50'
            }`}
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      )}

      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </header>
  );
}

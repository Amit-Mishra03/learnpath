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

  return (
    <header className="border-b border-zinc-800 bg-[#1E1E1E] text-white sticky top-0 z-20 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-white text-zinc-900">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">LearnPath</span>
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
                      ? 'bg-zinc-800 text-white'
                      : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-white'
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
              settingsActive ? 'bg-zinc-800' : 'hover:bg-zinc-800/70'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold overflow-hidden border shrink-0 ${
                settingsActive
                  ? 'border-white bg-zinc-800 text-white ring-2 ring-white/25'
                  : 'border-zinc-600 bg-zinc-800 text-white'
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
              <p className="text-sm font-medium leading-tight text-white">{user?.name}</p>
              <p className="text-xs leading-tight text-zinc-400">{user?.email}</p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setLogoutModalOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="sm:hidden inline-flex items-center justify-center rounded-lg border border-zinc-700 p-2 text-zinc-200 hover:bg-zinc-800"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="sm:hidden border-t border-zinc-800 bg-[#1E1E1E] px-4 py-3 space-y-2">
          <div className="pb-2 border-b border-zinc-800 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full border border-zinc-600 bg-zinc-800 text-white flex items-center justify-center text-xs font-bold overflow-hidden shrink-0">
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
              <p className="text-sm font-semibold truncate text-white">{user?.name}</p>
              <p className="text-xs truncate text-zinc-400">{user?.email}</p>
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
                  active
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-300 hover:bg-zinc-800/60 hover:text-white'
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
            className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10"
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

import {
  BarChart3,
  BookOpen,
  FileQuestion,
  FolderKanban,
  Layers,
  Link2,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ADMIN_SECTIONS = [
  { label: 'Overview Stats', icon: BarChart3, active: true },
  { label: 'Learning Paths', icon: FolderKanban, active: false },
  { label: 'Stages & Topics', icon: Layers, active: false },
  { label: 'Resources', icon: Link2, active: false },
  { label: 'Quizzes', icon: FileQuestion, active: false },
];

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <aside className="hidden md:flex md:w-64 md:flex-col bg-white border-r border-[#E2E8F0]">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-[#E2E8F0]">
          <div className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="font-bold text-slate-900">LearnPath Admin</span>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {ADMIN_SECTIONS.map(({ label, icon: Icon, active }) => (
            <div
              key={label}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${
                active
                  ? 'bg-blue-50 text-[#2563EB]'
                  : 'text-slate-500'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4" />
                {label}
              </span>
              {!active && (
                <span className="text-[11px] font-mono text-slate-400">Phase 6</span>
              )}
            </div>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b border-[#E2E8F0] h-16 px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 md:hidden">LearnPath Admin</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#2563EB]">
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin RBAC Verified
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-slate-900">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-8 max-w-5xl space-y-6">
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm">
            <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Signed in as <span className="font-medium text-slate-900">{user?.name}</span> (
              <span className="font-mono text-[#2563EB]">{user?.role}</span>). Role-based access
              control is active; full content CRUD and platform statistics will be built in Phase 6.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}

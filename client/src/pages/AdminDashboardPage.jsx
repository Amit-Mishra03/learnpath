import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  FileQuestion,
  FolderKanban,
  Layers,
  Link2,
  LogOut,
  Settings,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import AdminOverviewTab from '../components/admin/AdminOverviewTab';
import AdminPathsTab from '../components/admin/AdminPathsTab';
import AdminStagesTopicsTab from '../components/admin/AdminStagesTopicsTab';
import AdminResourcesTab from '../components/admin/AdminResourcesTab';
import AdminQuizzesTab from '../components/admin/AdminQuizzesTab';
import AdminSettingsTab from '../components/admin/AdminSettingsTab';
import RegisteredStudentsModal from '../components/admin/RegisteredStudentsModal';
import LogoutConfirmModal from '../components/LogoutConfirmModal';

const ADMIN_SECTIONS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'paths', label: 'Learning Paths', icon: FolderKanban },
  { id: 'stages-topics', label: 'Stages & Topics', icon: Layers },
  { id: 'resources', label: 'Resources', icon: Link2 },
  { id: 'quizzes', label: 'Quizzes', icon: FileQuestion },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [studentsModalOpen, setStudentsModalOpen] = useState(false);
  const [adminInfoOpen, setAdminInfoOpen] = useState(false);

  const [stats, setStats] = useState(null);
  const [paths, setPaths] = useState([]);
  const [stages, setStages] = useState([]);
  const [topics, setTopics] = useState([]);
  const [resources, setResources] = useState([]);
  const [quizzes, setQuizzes] = useState([]);

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  const loadAdminData = useCallback(async () => {
    try {
      const [statsRes, pathsRes, stagesRes, topicsRes, resourcesRes, quizzesRes] =
        await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/paths'),
          api.get('/admin/stages'),
          api.get('/admin/topics'),
          api.get('/admin/resources'),
          api.get('/admin/quizzes'),
        ]);

      setStats(statsRes.data.stats);
      setPaths(pathsRes.data.paths || []);
      setStages(stagesRes.data.stages || []);
      setTopics(topicsRes.data.topics || []);
      setResources(resourcesRes.data.resources || []);
      setQuizzes(quizzesRes.data.quizzes || []);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load admin data.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  useEffect(() => {
    if (!adminInfoOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setAdminInfoOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [adminInfoOpen]);

  const handleFeedback = (type, message) => {
    setFeedback({ type, message });
  };

  const accountId = user?.id || user?._id || '—';

  return (
    <div className="min-h-screen bg-[#121212] text-white flex">
      {/* Left Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col bg-[#181818] border-r border-zinc-800 shrink-0">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-zinc-800">
          <div className="w-8 h-8 rounded-lg bg-white text-zinc-950 flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="font-bold text-white tracking-tight">LearnPath Admin</span>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {ADMIN_SECTIONS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition text-left border-l-2 ${
                  active
                    ? 'bg-zinc-800 text-white border-white'
                    : 'text-zinc-400 border-transparent hover:bg-zinc-800/50 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="bg-[#181818] border-b border-zinc-800 h-16 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <span className="font-bold text-white md:hidden">LearnPath Admin</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-zinc-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Admin Panel
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setAdminInfoOpen(true)}
              aria-label="View admin account details"
              className="hidden sm:block text-right cursor-pointer hover:bg-zinc-800/70 px-3 py-1.5 rounded-lg transition"
            >
              <p className="text-sm font-medium text-white leading-tight">{user?.name}</p>
              <p className="text-xs text-zinc-400 leading-tight mt-0.5">{user?.email}</p>
            </button>

            <button
              type="button"
              onClick={() => setAdminInfoOpen(true)}
              aria-label="View admin account details"
              className="sm:hidden inline-flex items-center justify-center rounded-lg border border-zinc-700 bg-zinc-800 p-2 text-zinc-200 hover:bg-zinc-700 hover:text-white transition"
            >
              <UserCheck className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              aria-label="Admin Settings"
              title="Admin Settings"
              className={`inline-flex items-center justify-center rounded-lg border p-2 transition ${
                activeTab === 'settings'
                  ? 'border-white bg-white text-zinc-950'
                  : 'border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700 hover:text-white'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setLogoutModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 transition"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden xs:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Mobile Nav Bar */}
        <div className="md:hidden bg-[#181818] border-b border-zinc-800 px-4 py-2 flex gap-1.5 overflow-x-auto">
          {ADMIN_SECTIONS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                activeTab === id
                  ? 'bg-white text-zinc-950'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <main className="p-4 sm:p-8 max-w-6xl w-full space-y-6">
          {feedback && (
            <div
              role="status"
              className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 text-sm ${
                feedback.type === 'error'
                  ? 'border-red-500/30 bg-red-500/10 text-red-400'
                  : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
              }`}
            >
              <div className="flex items-center gap-2">
                {feedback.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                )}
                <span>{feedback.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="text-xs font-semibold underline underline-offset-4 hover:opacity-80"
              >
                Dismiss
              </button>
            </div>
          )}

          {activeTab === 'overview' && (
            <AdminOverviewTab
              stats={stats}
              loading={loading}
              onNavigate={setActiveTab}
              onOpenStudents={() => setStudentsModalOpen(true)}
            />
          )}

          {activeTab === 'paths' && (
            <AdminPathsTab
              paths={paths}
              onRefresh={loadAdminData}
              onFeedback={handleFeedback}
            />
          )}

          {activeTab === 'stages-topics' && (
            <AdminStagesTopicsTab
              paths={paths}
              stages={stages}
              topics={topics}
              onRefresh={loadAdminData}
              onFeedback={handleFeedback}
            />
          )}

          {activeTab === 'resources' && (
            <AdminResourcesTab
              topics={topics}
              resources={resources}
              onRefresh={loadAdminData}
              onFeedback={handleFeedback}
            />
          )}

          {activeTab === 'quizzes' && (
            <AdminQuizzesTab
              topics={topics}
              quizzes={quizzes}
              onRefresh={loadAdminData}
              onFeedback={handleFeedback}
            />
          )}

          {activeTab === 'settings' && <AdminSettingsTab />}
        </main>
      </div>

      {/* Admin Quick Info Modal */}
      {adminInfoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setAdminInfoOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-info-title"
        >
          <div
            className="bg-[#1E1E1E] border border-zinc-800 rounded-xl max-w-sm w-full p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="admin-info-title" className="text-lg font-semibold text-white">
                  Administrator Account
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Signed in session details
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAdminInfoOpen(false)}
                aria-label="Close admin info"
                className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 text-sm">
              <div>
                <p className="text-xs text-zinc-400">Full Name</p>
                <p className="font-semibold text-white">{user?.name || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Email Address</p>
                <p className="text-zinc-200">{user?.email || '—'}</p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1">
                <div>
                  <p className="text-xs text-zinc-400">Role</p>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                    <ShieldCheck className="w-3 h-3" />
                    Administrator
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs text-zinc-400">Status</p>
                  <span className="mt-1 inline-flex rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-200">
                    Active
                  </span>
                </div>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Account ID</p>
                <p className="font-mono text-xs text-zinc-300 break-all">{accountId}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdminInfoOpen(false)}
                className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 transition"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setAdminInfoOpen(false);
                  setActiveTab('settings');
                }}
                className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition"
              >
                Open Admin Settings
              </button>
            </div>
          </div>
        </div>
      )}

      <RegisteredStudentsModal
        open={studentsModalOpen}
        onClose={() => setStudentsModalOpen(false)}
      />

      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}

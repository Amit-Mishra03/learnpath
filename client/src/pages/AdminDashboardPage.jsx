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
  ShieldCheck,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import AdminOverviewTab from '../components/admin/AdminOverviewTab';
import AdminPathsTab from '../components/admin/AdminPathsTab';
import AdminStagesTopicsTab from '../components/admin/AdminStagesTopicsTab';
import AdminResourcesTab from '../components/admin/AdminResourcesTab';
import AdminQuizzesTab from '../components/admin/AdminQuizzesTab';
import LogoutConfirmModal from '../components/LogoutConfirmModal';

const ADMIN_SECTIONS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'paths', label: 'Learning Paths', icon: FolderKanban },
  { id: 'stages-topics', label: 'Stages & Topics', icon: Layers },
  { id: 'resources', label: 'Resources', icon: Link2 },
  { id: 'quizzes', label: 'Quizzes', icon: FileQuestion },
];

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  const [stats, setStats] = useState(null);
  const [paths, setPaths] = useState([]);
  const [stages, setStages] = useState([]);
  const [topics, setTopics] = useState([]);
  const [resources, setResources] = useState([]);
  const [quizzes, setQuizzes] = useState([]);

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

  const handleFeedback = (type, message) => {
    setFeedback({ type, message });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <aside className="hidden md:flex md:w-64 md:flex-col bg-white border-r border-[#E2E8F0] shrink-0">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-[#E2E8F0]">
          <div className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="font-bold text-slate-900">LearnPath Admin</span>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {ADMIN_SECTIONS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors text-left ${
                  active
                    ? 'bg-blue-50 text-[#2563EB]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[#E2E8F0] h-16 px-4 sm:px-8 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 md:hidden">LearnPath Admin</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#2563EB]">
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin Panel
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-slate-900">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={() => setLogoutModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </header>

        <div className="md:hidden bg-white border-b border-[#E2E8F0] px-4 py-2 flex gap-1 overflow-x-auto">
          {ADMIN_SECTIONS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                activeTab === id
                  ? 'bg-blue-50 text-[#2563EB]'
                  : 'text-slate-600'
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
                  ? 'border-red-200 bg-red-50 text-[#EF4444]'
                  : 'border-emerald-200 bg-emerald-50 text-[#10B981]'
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
                className="text-xs font-semibold underline"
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
        </main>
      </div>

      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}

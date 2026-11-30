import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  History,
  ListChecks,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import StudentNavbar from '../components/StudentNavbar';
import TopicStatusBadge from '../components/TopicStatusBadge';
import RecommendationBanner from '../components/RecommendationBanner';

function formatTimestamp(isoString) {
  if (!isoString) return '';
  return new Date(isoString).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('pending');

  useEffect(() => {
    let active = true;

    async function fetchDashboard() {
      setLoading(true);
      setError('');
      try {
        const [dashRes, recRes] = await Promise.all([
          api.get('/dashboard'),
          api.get('/recommendations/next'),
        ]);
        if (active) {
          setDashboard(dashRes.data);
          setRecommendation(recRes.data.recommendation);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Failed to load dashboard data.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchDashboard();
    return () => {
      active = false;
    };
  }, [user?.activePathId]);

  const stats = dashboard?.stats || {
    totalTopics: 0,
    completedCount: 0,
    inProgressCount: 0,
    pendingCount: 0,
    completionPercent: 0,
    weakAreaCount: 0,
  };

  const displayedTopics =
    activeTab === 'pending'
      ? dashboard?.pendingTopics || []
      : dashboard?.completedTopics || [];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <StudentNavbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Welcome back, {user?.name}
            </h1>
            {user?.learningGoal && (
              <p className="mt-1 text-sm text-slate-600">
                Target Goal: <span className="font-medium text-slate-800">{user.learningGoal}</span>
              </p>
            )}
          </div>
          <Link
            to="/paths"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-blue-700"
          >
            <Compass className="w-4 h-4" />
            Browse All Paths
          </Link>
        </div>

        {loading ? (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 animate-pulse h-36" />
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="bg-white rounded-xl border border-[#E2E8F0] p-5 h-24 animate-pulse" />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#EF4444]">
            {error}
          </div>
        ) : !dashboard?.activePath ? (
          <div className="space-y-6">
            <RecommendationBanner recommendation={recommendation} />
            <section className="bg-white rounded-2xl border border-[#E2E8F0] p-8 sm:p-10 text-center shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto mb-4">
              <Compass className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Choose Your Active Learning Path</h2>
            <p className="mt-2 text-sm text-slate-600 max-w-lg mx-auto">
              Select a structured learning path from the catalog to start tracking completed
              topics, unlocking prerequisites, and monitoring your overall progress.
            </p>
            <Link
              to="/paths"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              Select a Learning Path
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>
          </div>
        ) : (
          <>
            <RecommendationBanner recommendation={recommendation} />
            <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm space-y-5">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#2563EB]">
                      Active Learning Path
                    </span>
                    <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-mono text-slate-700">
                      {dashboard.activePath.category} · {dashboard.activePath.difficulty}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                    {dashboard.activePath.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {dashboard.activePath.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <Link
                    to="/paths"
                    className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Switch Path
                  </Link>
                  <Link
                    to={`/paths/${dashboard.activePath._id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
                  >
                    Open Roadmap
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">Overall Path Completion</span>
                  <span className="font-mono font-bold text-[#2563EB]">
                    {stats.completionPercent}% ({stats.completedCount}/{stats.totalTopics} topics)
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#10B981] transition-all duration-300"
                    style={{ width: `${stats.completionPercent}%` }}
                  />
                </div>
              </div>
            </section>

            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <span>Completed</span>
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900 font-mono">
                  {stats.completedCount}
                </p>
                <p className="mt-1 text-xs text-slate-500">of {stats.totalTopics} topics</p>
              </div>

              <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <span>Remaining</span>
                  <ListChecks className="w-4 h-4 text-[#2563EB]" />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900 font-mono">
                  {stats.pendingCount}
                </p>
                <p className="mt-1 text-xs text-slate-500">topics pending</p>
              </div>

              <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <span>In Progress</span>
                  <Clock className="w-4 h-4 text-[#2563EB]" />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900 font-mono">
                  {stats.inProgressCount}
                </p>
                <p className="mt-1 text-xs text-slate-500">currently active</p>
              </div>

              <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <span>Avg Quiz Score</span>
                  <Award className="w-4 h-4 text-[#2563EB]" />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900 font-mono">
                  {stats.averageQuizScore !== null && stats.averageQuizScore !== undefined
                    ? `${stats.averageQuizScore}%`
                    : '--'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {stats.weakAreaCount > 0
                    ? `${stats.weakAreaCount} weak area(s) flagged`
                    : 'across quiz attempts'}
                </p>
              </div>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#2563EB]" />
                    <h2 className="text-base font-bold text-slate-900">Path Topics</h2>
                  </div>

                  <div className="inline-flex rounded-lg bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab('pending')}
                      className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                        activeTab === 'pending'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Pending ({stats.pendingCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('completed')}
                      className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                        activeTab === 'completed'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Completed ({stats.completedCount})
                    </button>
                  </div>
                </div>

                {displayedTopics.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    {activeTab === 'pending'
                      ? 'All topics in this learning path are completed!'
                      : 'No completed topics yet. Open any eligible topic to begin.'}
                  </div>
                ) : (
                  <div className="divide-y divide-[#E2E8F0]">
                    {displayedTopics.map((topic) => (
                      <Link
                        key={topic._id}
                        to={`/topics/${topic._id}`}
                        className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900 truncate">
                              {topic.title}
                            </span>
                            <TopicStatusBadge
                              status={topic.status}
                              isUnlocked={topic.isUnlocked}
                              needsRevision={topic.needsRevision}
                            />
                          </div>
                          <p className="mt-1 text-xs text-slate-500 truncate">
                            {topic.stageTitle}
                            {!topic.isUnlocked && topic.missingPrerequisites?.length > 0
                              ? ` · Locked until: ${topic.missingPrerequisites
                                  .map((m) => m.title)
                                  .join(', ')}`
                              : ''}
                          </p>
                        </div>

                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center gap-2">
                  <History className="w-4 h-4 text-[#2563EB]" />
                  <h2 className="text-base font-bold text-slate-900">Recent Activity</h2>
                </div>

                {dashboard.recentHistory?.length > 0 ? (
                  <div className="divide-y divide-[#E2E8F0]">
                    {dashboard.recentHistory.map((item) => (
                      <Link
                        key={item._id}
                        to={`/topics/${item.topicId}`}
                        className="block px-6 py-3.5 hover:bg-[#F8FAFC] transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {item.topicTitle}
                          </p>
                          <TopicStatusBadge
                            status={item.status}
                            isUnlocked
                            needsRevision={item.needsRevision}
                          />
                        </div>
                        <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                          <span className="truncate">{item.stageTitle}</span>
                          <span className="shrink-0 ml-2 font-mono">
                            {formatTimestamp(item.updatedAt)}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-sm text-slate-500">
                    No activity recorded yet. Start studying a topic to build your learning
                    history.
                  </div>
                )}
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-[#2563EB]" />
                  <h2 className="text-base font-bold text-slate-900">Past Quiz Attempts</h2>
                </div>
                <span className="text-xs font-mono text-slate-500">
                  {dashboard.recentAttempts?.length || 0} recent
                </span>
              </div>

              {dashboard.recentAttempts?.length > 0 ? (
                <div className="divide-y divide-[#E2E8F0]">
                  {dashboard.recentAttempts.map((attempt) => (
                    <div
                      key={attempt._id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8FAFC] transition-colors"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {attempt.topicId?.title || attempt.quizId?.title || 'Topic Quiz'}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Attempted {formatTimestamp(attempt.attemptedAt)} · Passing threshold:{' '}
                          <span className="font-mono">
                            {attempt.topicId?.passingScore ?? 60}%
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold font-mono ${
                            attempt.passed
                              ? 'border-emerald-200 bg-emerald-50 text-[#10B981]'
                              : 'border-amber-200 bg-amber-50 text-[#F59E0B]'
                          }`}
                        >
                          {attempt.scorePercent}% · {attempt.passed ? 'Passed' : 'Needs Revision'}
                        </span>
                        {attempt.topicId?._id && (
                          <Link
                            to={`/topics/${attempt.topicId._id}/quiz`}
                            className="text-xs font-semibold text-[#2563EB] hover:text-blue-700"
                          >
                            Retake
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-sm text-slate-500">
                  No quiz attempts yet. Open any unlocked topic and click Attempt Quiz to test
                  your understanding.
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

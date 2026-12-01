import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  History,
  ListChecks,
  TrendingUp,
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
    averageQuizScore: null,
  };

  const displayedTopics =
    activeTab === 'pending'
      ? dashboard?.pendingTopics || []
      : dashboard?.completedTopics || [];

  const headerCtaPath = dashboard?.activePath
    ? `/paths/${dashboard.activePath._id}`
    : '/paths';
  const headerCtaLabel = dashboard?.activePath ? 'Continue Learning' : 'Explore Paths';

  return (
    <div className="min-h-screen bg-[#121212] text-white">
      <StudentNavbar />

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Top Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Welcome back, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              {dashboard?.activePath ? (
                <>
                  Active Learning Path:{' '}
                  <span className="font-medium text-zinc-200">
                    {dashboard.activePath.title}
                  </span>
                </>
              ) : user?.learningGoal ? (
                <>
                  Target Goal:{' '}
                  <span className="font-medium text-zinc-200">{user.learningGoal}</span>
                </>
              ) : (
                'Select a structured learning path to track progress and get next-step guidance.'
              )}
            </p>
          </div>

          <Link
            to={headerCtaPath}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition shrink-0"
          >
            <span>{headerCtaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </header>

        {loading ? (
          <div className="space-y-6">
            <div className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-6 animate-pulse h-32" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-5 h-28 animate-pulse"
                />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/40 bg-red-950/50 p-4 text-sm text-red-300">
            {error}
          </div>
        ) : !dashboard?.activePath ? (
          <div className="space-y-6">
            <RecommendationBanner recommendation={recommendation} />

            <section className="bg-[#1E1E1E] rounded-xl border border-zinc-700/70 p-8 sm:p-10 text-center">
              <div className="w-12 h-12 rounded-xl bg-zinc-800 border border-zinc-700 text-white flex items-center justify-center mx-auto mb-4">
                <Compass className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-semibold text-white">
                Choose Your Active Learning Path
              </h2>
              <p className="mt-2 text-sm text-zinc-400 max-w-lg mx-auto">
                Select a structured learning path from the catalog to start tracking completed
                topics, unlocking prerequisites, and monitoring your overall progress.
              </p>
              <Link
                to="/paths"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition"
              >
                Explore Paths
                <ArrowRight className="w-4 h-4" />
              </Link>
            </section>
          </div>
        ) : (
          <>
            {/* Recommended Next Step Hero Card */}
            <RecommendationBanner recommendation={recommendation} />

            {/* KPI Summary Grid */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#1E1E1E] rounded-xl border border-zinc-700/70 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-400">Overall Progress</span>
                  <TrendingUp className="w-4 h-4 text-zinc-300" />
                </div>
                <p className="mt-2 text-3xl font-bold text-white font-mono">
                  {stats.completionPercent}%
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  {stats.completedCount} of {stats.totalTopics} topics done
                </p>
              </div>

              <div className="bg-[#1E1E1E] rounded-xl border border-zinc-700/70 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-400">Completed Topics</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <p className="mt-2 text-3xl font-bold text-white font-mono">
                  {stats.completedCount}
                </p>
                <p className="mt-1 text-xs text-zinc-400">verified milestones</p>
              </div>

              <div className="bg-[#1E1E1E] rounded-xl border border-zinc-700/70 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-400">Pending Topics</span>
                  <ListChecks className="w-4 h-4 text-zinc-300" />
                </div>
                <p className="mt-2 text-3xl font-bold text-white font-mono">
                  {stats.pendingCount}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  {stats.inProgressCount} currently in progress
                </p>
              </div>

              <div className="bg-[#1E1E1E] rounded-xl border border-zinc-700/70 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-400">Average Quiz Score</span>
                  <Award className="w-4 h-4 text-amber-400" />
                </div>
                <p className="mt-2 text-3xl font-bold text-white font-mono">
                  {stats.averageQuizScore !== null && stats.averageQuizScore !== undefined
                    ? `${stats.averageQuizScore}%`
                    : '--'}
                </p>
                <p className="mt-1 text-xs text-zinc-400">
                  {stats.weakAreaCount > 0
                    ? `${stats.weakAreaCount} weak area(s) flagged`
                    : 'across quiz attempts'}
                </p>
              </div>
            </section>

            {/* Progress Bar & Active Path Overview */}
            <section className="bg-[#1E1E1E] rounded-xl border border-zinc-700/70 p-6 space-y-5">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                      Active Path
                    </span>
                    <span className="inline-flex items-center rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-xs font-mono text-zinc-300">
                      {dashboard.activePath.category} · {dashboard.activePath.difficulty}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-semibold text-white">
                    {dashboard.activePath.title}
                  </h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    {dashboard.activePath.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <Link
                    to="/paths"
                    className="inline-flex items-center rounded-lg bg-zinc-800 text-white border border-zinc-700 px-3.5 py-2 text-sm font-medium hover:bg-zinc-700 transition"
                  >
                    Switch Path
                  </Link>
                  <Link
                    to={`/paths/${dashboard.activePath._id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition"
                  >
                    Open Roadmap
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-zinc-300">Overall Path Completion</span>
                  <span className="font-mono font-semibold text-white">
                    {stats.completionPercent}% ({stats.completedCount}/{stats.totalTopics} topics)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-white transition-all duration-300"
                    style={{ width: `${stats.completionPercent}%` }}
                  />
                </div>
              </div>
            </section>

            {/* Bottom Two-Column Section */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left: Topics & Recent Learning Activity */}
              <div className="bg-[#1E1E1E] rounded-xl border border-zinc-700/70 overflow-hidden">
                <div className="px-6 py-4 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-zinc-300" />
                    <h2 className="text-base font-semibold text-white">
                      Topics &amp; Activity
                    </h2>
                  </div>

                  <div className="inline-flex rounded-lg bg-zinc-900 border border-zinc-800 p-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab('pending')}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        activeTab === 'pending'
                          ? 'bg-zinc-700 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Pending ({stats.pendingCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('completed')}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                        activeTab === 'completed'
                          ? 'bg-zinc-700 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      Completed ({stats.completedCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('activity')}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors inline-flex items-center gap-1 ${
                        activeTab === 'activity'
                          ? 'bg-zinc-700 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <History className="w-3 h-3" />
                      Activity
                    </button>
                  </div>
                </div>

                {activeTab === 'activity' ? (
                  dashboard.recentHistory?.length > 0 ? (
                    <div className="divide-y divide-zinc-800">
                      {dashboard.recentHistory.map((item) => (
                        <Link
                          key={item._id}
                          to={`/topics/${item.topicId}`}
                          className="block px-6 py-4 hover:bg-zinc-800/50 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-white truncate">
                              {item.topicTitle}
                            </p>
                            <TopicStatusBadge
                              status={item.status}
                              isUnlocked
                              needsRevision={item.needsRevision}
                            />
                          </div>
                          <div className="mt-1 flex items-center justify-between text-xs text-zinc-400">
                            <span className="truncate">{item.stageTitle}</span>
                            <span className="shrink-0 ml-2 font-mono text-zinc-300">
                              {formatTimestamp(item.updatedAt)}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-sm text-zinc-400">
                      No activity recorded yet. Start studying a topic to build your learning
                      history.
                    </div>
                  )
                ) : displayedTopics.length === 0 ? (
                  <div className="p-8 text-center text-sm text-zinc-400">
                    {activeTab === 'pending'
                      ? 'All topics in this learning path are completed!'
                      : 'No completed topics yet. Open any eligible topic to begin.'}
                  </div>
                ) : (
                  <div className="divide-y divide-zinc-800">
                    {displayedTopics.map((topic) => (
                      <Link
                        key={topic._id}
                        to={`/topics/${topic._id}`}
                        className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-zinc-800/50 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-white truncate">
                              {topic.title}
                            </span>
                            <TopicStatusBadge
                              status={topic.status}
                              isUnlocked={topic.isUnlocked}
                              needsRevision={topic.needsRevision}
                            />
                          </div>
                          <p className="mt-1 text-xs text-zinc-400 truncate">
                            {topic.stageTitle}
                            {!topic.isUnlocked && topic.missingPrerequisites?.length > 0
                              ? ` · Locked until: ${topic.missingPrerequisites
                                  .map((m) => m.title)
                                  .join(', ')}`
                              : ''}
                          </p>
                        </div>

                        <ArrowRight className="w-4 h-4 text-zinc-400 shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Right: Past Quiz Attempts */}
              <div className="bg-[#1E1E1E] rounded-xl border border-zinc-700/70 overflow-hidden">
                <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-zinc-300" />
                    <h2 className="text-base font-semibold text-white">Past Quiz Attempts</h2>
                  </div>
                  <span className="text-xs font-mono text-zinc-400">
                    {dashboard.recentAttempts?.length || 0} recent
                  </span>
                </div>

                {dashboard.recentAttempts?.length > 0 ? (
                  <div className="divide-y divide-zinc-800">
                    {dashboard.recentAttempts.map((attempt) => (
                      <div
                        key={attempt._id}
                        className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-800/40 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            {attempt.topicId?.title || attempt.quizId?.title || 'Topic Quiz'}
                          </p>
                          <p className="mt-0.5 text-xs text-zinc-400">
                            {formatTimestamp(attempt.attemptedAt)} · Pass threshold:{' '}
                            <span className="font-mono text-zinc-300">
                              {attempt.topicId?.passingScore ?? 60}%
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold font-mono ${
                              attempt.passed
                                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400'
                                : 'border-amber-500/30 bg-amber-500/15 text-amber-400'
                            }`}
                          >
                            {attempt.scorePercent}% ·{' '}
                            {attempt.passed ? 'Passed' : 'Needs Revision'}
                          </span>
                          {attempt.topicId?._id && (
                            <Link
                              to={`/topics/${attempt.topicId._id}/quiz`}
                              className="rounded-lg bg-zinc-800 border border-zinc-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-zinc-700 transition"
                            >
                              Retake
                            </Link>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-sm text-zinc-400">
                    No quiz attempts yet. Open any unlocked topic and click Attempt Quiz to test
                    your understanding.
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Code2,
  ExternalLink,
  FileText,
  GitBranch,
  GraduationCap,
  Lock,
  RotateCcw,
  Video,
} from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import StudentNavbar from '../components/StudentNavbar';
import TopicStatusBadge from '../components/TopicStatusBadge';

const RESOURCE_META = {
  documentation: {
    label: 'Docs',
    icon: FileText,
    badge: 'bg-zinc-800 text-zinc-200 border-zinc-700',
  },
  article: {
    label: 'Article',
    icon: BookOpen,
    badge: 'bg-zinc-800 text-zinc-300 border-zinc-700',
  },
  video: {
    label: 'Video',
    icon: Video,
    badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  },
  course: {
    label: 'Course',
    icon: GraduationCap,
    badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  },
  practice: {
    label: 'Practice',
    icon: Code2,
    badge: 'bg-zinc-800 text-white border-zinc-600',
  },
};

export default function TopicDetailPage() {
  const { topicId } = useParams();
  const toast = useToast();
  const [topic, setTopic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const fetchTopic = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/topics/${topicId}`);
      setTopic(res.data.topic);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load topic details.');
    } finally {
      setLoading(false);
    }
  }, [topicId]);

  useEffect(() => {
    setActionError('');
    setActionMessage('');
    fetchTopic();
  }, [fetchTopic]);

  const handleStatusChange = async (newStatus) => {
    setUpdatingStatus(true);
    setActionError('');
    setActionMessage('');
    try {
      const res = await api.patch(`/progress/topic/${topicId}`, { status: newStatus });
      setActionMessage(res.data.message);
      toast.success(res.data.message);
      setTopic((prev) =>
        prev
          ? {
              ...prev,
              userStatus: res.data.progress.status,
              completedAt: res.data.progress.completedAt,
            }
          : prev
      );
    } catch (err) {
      setActionError(err.response?.data?.message || 'Unable to update topic progress.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#121212] text-white">
      <StudentNavbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {loading ? (
          <div className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-8 animate-pulse space-y-4">
            <div className="h-4 w-56 bg-zinc-800 rounded" />
            <div className="h-8 w-2/3 bg-zinc-800 rounded" />
            <div className="h-20 w-full bg-zinc-900 rounded" />
          </div>
        ) : error ? (
          <div className="space-y-4">
            <Link
              to="/paths"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Learning Paths
            </Link>
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
              {error}
            </div>
          </div>
        ) : topic ? (
          <>
            <nav className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-zinc-400">
              <Link to="/paths" className="hover:text-white font-medium transition-colors">
                Catalog
              </Link>
              <span className="text-zinc-600">/</span>
              {topic.pathId && (
                <>
                  <Link
                    to={`/paths/${topic.pathId._id}`}
                    className="hover:text-white font-medium transition-colors"
                  >
                    {topic.pathId.title}
                  </Link>
                  <span className="text-zinc-600">/</span>
                </>
              )}
              {topic.stageId && <span className="text-zinc-300">{topic.stageId.title}</span>}
            </nav>

            <section className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {topic.stageId && (
                    <span className="inline-flex items-center rounded-md border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-xs font-semibold text-white font-mono">
                      Topic {topic.stageId.order}.{topic.order}
                    </span>
                  )}
                  <TopicStatusBadge
                    status={topic.userStatus}
                    isUnlocked={topic.isUnlocked}
                    needsRevision={topic.needsRevision}
                  />
                  <span className="inline-flex items-center rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-xs font-mono text-zinc-300">
                    Passing Score: {topic.passingScore}%
                  </span>
                  {topic.bestScore !== null && (
                    <span className="inline-flex items-center rounded-md border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-xs font-mono font-semibold text-emerald-400">
                      Best Score: {topic.bestScore}%
                    </span>
                  )}
                </div>

                {topic.pathId && (
                  <Link
                    to={`/paths/${topic.pathId._id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Path
                  </Link>
                )}
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white">{topic.title}</h1>
                {topic.description && (
                  <p className="mt-2.5 text-sm sm:text-base text-zinc-400 leading-relaxed">
                    {topic.description}
                  </p>
                )}
              </div>

              {!topic.isUnlocked && topic.userStatus !== 'completed' && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3">
                  <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-300">
                    <p className="font-semibold text-amber-200">
                      Topic Locked — Prerequisites Incomplete
                    </p>
                    <p className="mt-0.5 text-amber-300/90">
                      Complete the prerequisite topics below before starting or marking this topic
                      as completed.
                    </p>
                  </div>
                </div>
              )}

              {actionError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 flex items-start gap-2.5 text-sm text-red-400"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{actionError}</span>
                </div>
              )}

              {actionMessage && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 flex items-center gap-2 text-sm text-emerald-400 font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{actionMessage}</span>
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-3">
                {topic.userStatus !== 'completed' && (
                  <button
                    type="button"
                    disabled={updatingStatus || !topic.isUnlocked}
                    onClick={() => handleStatusChange('completed')}
                    className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {updatingStatus ? 'Saving...' : 'Mark as Completed'}
                  </button>
                )}

                {topic.userStatus === 'not_started' && (
                  <button
                    type="button"
                    disabled={updatingStatus || !topic.isUnlocked}
                    onClick={() => handleStatusChange('in_progress')}
                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    <Clock className="w-4 h-4" />
                    Mark In Progress
                  </button>
                )}

                {topic.userStatus === 'completed' && (
                  <button
                    type="button"
                    disabled={updatingStatus}
                    onClick={() => handleStatusChange('in_progress')}
                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 transition"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reopen as In Progress
                  </button>
                )}

                {topic.hasQuiz && (
                  topic.isUnlocked ? (
                    <Link
                      to={`/topics/${topic._id}/quiz`}
                      className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition"
                    >
                      <ClipboardCheck className="w-4 h-4" />
                      {topic.bestScore !== null ? 'Retake Quiz' : 'Attempt Quiz'}
                    </Link>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-500 cursor-not-allowed">
                      <Lock className="w-4 h-4" />
                      Quiz Locked
                    </span>
                  )
                )}
              </div>

              <div className="pt-4 border-t border-zinc-800">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 mb-3">
                  <GitBranch className="w-4 h-4 text-zinc-300" />
                  Prerequisites
                </h2>

                {topic.prerequisites?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {topic.prerequisites.map((prereq) => (
                      <Link
                        key={prereq._id}
                        to={`/topics/${prereq._id}`}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                          prereq.isCompleted
                            ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'
                            : 'border-amber-500/30 bg-amber-500/15 text-amber-400 hover:bg-amber-500/25'
                        }`}
                      >
                        {prereq.isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>{prereq.title}</span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-emerald-400 font-medium">
                    No prerequisites required — you can start this topic right away.
                  </p>
                )}
              </div>
            </section>

            <section className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-6 sm:p-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">Curated Study Resources</h2>
                <span className="text-xs font-mono text-zinc-400">
                  {topic.resources?.length || 0} items
                </span>
              </div>

              {topic.resources?.length > 0 ? (
                <div className="space-y-3">
                  {topic.resources.map((resource) => {
                    const meta = RESOURCE_META[resource.type] || RESOURCE_META.article;
                    const Icon = meta.icon;
                    return (
                      <a
                        key={resource._id}
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4 hover:border-zinc-600 transition-all"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-lg border border-zinc-700 bg-zinc-800 text-zinc-200 group-hover:bg-white group-hover:text-zinc-950 group-hover:border-white flex items-center justify-center shrink-0 transition-colors">
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm sm:text-base font-semibold text-white truncate">
                              {resource.title}
                            </p>
                            <div className="mt-1 flex items-center gap-2">
                              <span
                                className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold ${meta.badge}`}
                              >
                                {meta.label}
                              </span>
                              <span className="text-xs text-zinc-400 truncate hidden sm:inline">
                                {resource.url}
                              </span>
                            </div>
                          </div>
                        </div>

                        <ExternalLink className="w-4 h-4 text-zinc-400 group-hover:text-white shrink-0 transition-colors" />
                      </a>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-zinc-400">
                  No resources attached to this topic yet.
                </p>
              )}
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}

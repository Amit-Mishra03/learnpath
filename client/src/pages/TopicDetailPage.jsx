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
    label: 'Documentation',
    icon: FileText,
    badge: 'bg-blue-50 text-[#2563EB] border-blue-200',
  },
  article: {
    label: 'Article',
    icon: BookOpen,
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  video: {
    label: 'Video',
    icon: Video,
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  course: {
    label: 'Course',
    icon: GraduationCap,
    badge: 'bg-emerald-50 text-[#10B981] border-emerald-200',
  },
  practice: {
    label: 'Practice',
    icon: Code2,
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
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
    <div className="min-h-screen bg-[#F8FAFC]">
      <StudentNavbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {loading ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 animate-pulse space-y-4">
            <div className="h-4 w-56 bg-slate-200 rounded" />
            <div className="h-8 w-2/3 bg-slate-200 rounded" />
            <div className="h-20 w-full bg-slate-100 rounded" />
          </div>
        ) : error ? (
          <div className="space-y-4">
            <Link
              to="/paths"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#2563EB]"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Learning Paths
            </Link>
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#EF4444]">
              {error}
            </div>
          </div>
        ) : topic ? (
          <>
            <nav className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500">
              <Link to="/paths" className="hover:text-[#2563EB] font-medium">
                Catalog
              </Link>
              <span>/</span>
              {topic.pathId && (
                <>
                  <Link
                    to={`/paths/${topic.pathId._id}`}
                    className="hover:text-[#2563EB] font-medium"
                  >
                    {topic.pathId.title}
                  </Link>
                  <span>/</span>
                </>
              )}
              {topic.stageId && <span className="text-slate-600">{topic.stageId.title}</span>}
            </nav>

            <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {topic.stageId && (
                    <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2563EB] font-mono">
                      Topic {topic.stageId.order}.{topic.order}
                    </span>
                  )}
                  <TopicStatusBadge
                    status={topic.userStatus}
                    isUnlocked={topic.isUnlocked}
                    needsRevision={topic.needsRevision}
                  />
                  <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-mono text-slate-700">
                    Passing Score: {topic.passingScore}%
                  </span>
                  {topic.bestScore !== null && (
                    <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 text-xs font-mono font-semibold text-[#2563EB]">
                      Best Score: {topic.bestScore}%
                    </span>
                  )}
                </div>

                {topic.pathId && (
                  <Link
                    to={`/paths/${topic.pathId._id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#2563EB]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Path
                  </Link>
                )}
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{topic.title}</h1>
                {topic.description && (
                  <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {topic.description}
                  </p>
                )}
              </div>

              {!topic.isUnlocked && topic.userStatus !== 'completed' && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
                  <Lock className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
                  <div className="text-sm text-amber-900">
                    <p className="font-semibold">Topic Locked — Prerequisites Incomplete</p>
                    <p className="mt-0.5 text-amber-800">
                      Complete the prerequisite topics below before starting or marking this topic
                      as completed.
                    </p>
                  </div>
                </div>
              )}

              {actionError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-3.5 flex items-start gap-2.5 text-sm text-[#EF4444]"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{actionError}</span>
                </div>
              )}

              {actionMessage && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 flex items-center gap-2 text-sm text-[#10B981] font-medium">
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
                    className="inline-flex items-center gap-2 rounded-lg bg-[#10B981] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                    className="inline-flex items-center gap-2 rounded-lg border border-[#2563EB] bg-blue-50 px-4 py-2.5 text-sm font-semibold text-[#2563EB] hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
                    className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reopen as In Progress
                  </button>
                )}

                {topic.hasQuiz && (
                  topic.isUnlocked ? (
                    <Link
                      to={`/topics/${topic._id}/quiz`}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
                    >
                      <ClipboardCheck className="w-4 h-4" />
                      {topic.bestScore !== null ? 'Retake Quiz' : 'Attempt Quiz'}
                    </Link>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-medium text-[#94A3B8] cursor-not-allowed">
                      <Lock className="w-4 h-4" />
                      Quiz Locked
                    </span>
                  )
                )}
              </div>

              <div className="pt-4 border-t border-[#E2E8F0]">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-3">
                  <GitBranch className="w-4 h-4 text-[#2563EB]" />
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
                            ? 'border-emerald-200 bg-emerald-50 text-[#10B981] hover:bg-emerald-100'
                            : 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100'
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
                  <p className="text-sm text-[#10B981] font-medium">
                    No prerequisites required — you can start this topic right away.
                  </p>
                )}
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900">Curated Study Resources</h2>
                <span className="text-xs font-mono text-slate-500">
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
                        className="group flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] p-4 hover:border-[#2563EB] hover:bg-blue-50/30 transition-all"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 group-hover:bg-blue-100 group-hover:text-[#2563EB] flex items-center justify-center shrink-0 transition-colors">
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm sm:text-base font-semibold text-slate-900 group-hover:text-[#2563EB] truncate">
                              {resource.title}
                            </p>
                            <div className="mt-1 flex items-center gap-2">
                              <span
                                className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold ${meta.badge}`}
                              >
                                {meta.label}
                              </span>
                              <span className="text-xs text-slate-400 truncate hidden sm:inline">
                                {resource.url}
                              </span>
                            </div>
                          </div>
                        </div>

                        <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB] shrink-0" />
                      </a>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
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

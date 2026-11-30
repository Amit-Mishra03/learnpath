import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  GitBranch,
  Layers,
  Link2,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StudentNavbar from '../components/StudentNavbar';
import TopicStatusBadge from '../components/TopicStatusBadge';
import RecommendationBanner from '../components/RecommendationBanner';

export default function PathDetailPage() {
  const { pathId } = useParams();
  const { refreshUser } = useAuth();
  const toast = useToast();
  const [pathData, setPathData] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [expandedStages, setExpandedStages] = useState({});
  const [loading, setLoading] = useState(true);
  const [selecting, setSelecting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function fetchPath() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/paths/${pathId}`);
        if (active) {
          const loadedPath = res.data.path;
          setPathData(loadedPath);
          const initialExpanded = {};
          (loadedPath.stages || []).forEach((stage) => {
            initialExpanded[stage._id] = true;
          });
          setExpandedStages(initialExpanded);

          if (loadedPath.isActive) {
            const recRes = await api.get('/recommendations/next');
            if (active) {
              setRecommendation(recRes.data.recommendation);
            }
          } else {
            setRecommendation(null);
          }
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Failed to load learning path.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchPath();
    return () => {
      active = false;
    };
  }, [pathId]);

  const handleSetActive = async () => {
    setSelecting(true);
    setError('');
    try {
      const res = await api.post('/progress/select-path', { pathId });
      setPathData((prev) => (prev ? { ...prev, isActive: true } : prev));
      const [, recRes] = await Promise.all([refreshUser(), api.get('/recommendations/next')]);
      setRecommendation(recRes.data.recommendation);
      toast.success(res.data.message || 'Active learning path updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to set active learning path.');
    } finally {
      setSelecting(false);
    }
  };

  const toggleStage = (stageId) => {
    setExpandedStages((prev) => ({
      ...prev,
      [stageId]: !prev[stageId],
    }));
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <StudentNavbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Link
          to="/paths"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#2563EB] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Learning Paths
        </Link>

        {loading ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 animate-pulse space-y-4">
            <div className="h-6 w-40 bg-slate-200 rounded" />
            <div className="h-8 w-2/3 bg-slate-200 rounded" />
            <div className="h-16 w-full bg-slate-100 rounded" />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-[#EF4444]">
            {error}
          </div>
        ) : pathData ? (
          <>
            <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-8 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 font-mono">
                      {pathData.category}
                    </span>
                    <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#2563EB]">
                      {pathData.difficulty}
                    </span>
                    {pathData.isActive && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-[#10B981]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Active Path
                      </span>
                    )}
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    {pathData.title}
                  </h1>
                  <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                    {pathData.description}
                  </p>
                </div>

                {!pathData.isActive && (
                  <button
                    type="button"
                    disabled={selecting}
                    onClick={handleSetActive}
                    className="inline-flex items-center justify-center rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors shrink-0"
                  >
                    {selecting ? 'Activating...' : 'Set as Active Path'}
                  </button>
                )}
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-slate-600">
                  <div className="flex flex-wrap items-center gap-6">
                    <span className="inline-flex items-center gap-2 font-medium">
                      <Layers className="w-4 h-4 text-[#2563EB]" />
                      {pathData.stages.length} Stages
                    </span>
                    <span className="inline-flex items-center gap-2 font-medium">
                      <BookOpen className="w-4 h-4 text-[#10B981]" />
                      {pathData.completedCount} / {pathData.totalTopics} Topics Completed
                    </span>
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#2563EB]">
                    {pathData.completionPercent}%
                  </span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#10B981] transition-all duration-300"
                    style={{ width: `${pathData.completionPercent}%` }}
                  />
                </div>
              </div>
            </section>

            {pathData.isActive && recommendation && (
              <RecommendationBanner recommendation={recommendation} />
            )}

            <section className="space-y-4">
              {pathData.stages.map((stage) => {
                const isExpanded = Boolean(expandedStages[stage._id]);
                const stageCompleted = stage.topics.filter(
                  (t) => t.userStatus === 'completed'
                ).length;

                return (
                  <div
                    key={stage._id}
                    className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleStage(stage._id)}
                      className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 transition-colors"
                    >
                      <div className="flex items-start gap-3.5">
                        <span className="mt-0.5 inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#2563EB] text-white text-xs font-bold shrink-0">
                          {stage.order}
                        </span>
                        <div>
                          <h2 className="text-lg font-bold text-slate-900">{stage.title}</h2>
                          {stage.description && (
                            <p className="mt-0.5 text-sm text-slate-600">{stage.description}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="hidden sm:inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 font-mono">
                          {stageCompleted}/{stage.topics.length} done
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-[#E2E8F0] divide-y divide-[#E2E8F0]">
                        {stage.topics.length === 0 ? (
                          <p className="px-6 py-4 text-sm text-slate-500">
                            No topics added to this stage yet.
                          </p>
                        ) : (
                          stage.topics.map((topic) => {
                            const isLocked =
                              !topic.isUnlocked && topic.userStatus !== 'completed';
                            const isRecommended =
                              pathData.isActive &&
                              recommendation?.topic?._id === topic._id;

                            return (
                              <div
                                key={topic._id}
                                className={`px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                                  isRecommended
                                    ? 'bg-blue-50/40'
                                    : isLocked
                                      ? 'bg-slate-50/60'
                                      : 'hover:bg-[#F8FAFC]/80'
                                }`}
                              >
                                <div className="space-y-2">
                                  <div className="flex flex-wrap items-center gap-2.5">
                                    <span className="font-mono text-xs font-semibold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded">
                                      {stage.order}.{topic.order}
                                    </span>
                                    <h3
                                      className={`text-base font-semibold ${
                                        isLocked ? 'text-slate-500' : 'text-slate-900'
                                      }`}
                                    >
                                      {topic.title}
                                    </h3>
                                    <TopicStatusBadge
                                      status={topic.userStatus}
                                      isUnlocked={topic.isUnlocked}
                                      needsRevision={topic.needsRevision}
                                    />
                                    {isRecommended && (
                                      <span className="inline-flex items-center rounded-full bg-[#2563EB] px-2 py-0.5 text-[11px] font-semibold text-white">
                                        Recommended
                                      </span>
                                    )}
                                  </div>

                                  {topic.description && (
                                    <p className="text-sm text-slate-600">{topic.description}</p>
                                  )}

                                  <div className="flex flex-wrap items-center gap-2 pt-1">
                                    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                      <Link2 className="w-3.5 h-3.5" />
                                      {topic.resources?.length || 0}{' '}
                                      {topic.resources?.length === 1 ? 'resource' : 'resources'}
                                    </span>
                                    <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-mono text-slate-600">
                                      Pass: {topic.passingScore}%
                                    </span>

                                    {topic.prerequisites?.length > 0 ? (
                                      <span
                                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${
                                          topic.isUnlocked
                                            ? 'bg-emerald-50 border-emerald-200 text-[#10B981]'
                                            : 'bg-amber-50 border-amber-200 text-amber-800'
                                        }`}
                                      >
                                        <GitBranch className="w-3.5 h-3.5" />
                                        {topic.isUnlocked
                                          ? `Prereqs met (${topic.prerequisites.length})`
                                          : `Needs: ${topic.missingPrerequisites
                                              .map((m) => m.title)
                                              .join(', ')}`}
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-xs font-medium text-[#10B981]">
                                        No prerequisites
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <Link
                                  to={`/topics/${topic._id}`}
                                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:border-[#2563EB] hover:text-[#2563EB] transition-colors shrink-0"
                                >
                                  Open Topic
                                  <ArrowRight className="w-4 h-4" />
                                </Link>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          </>
        ) : null}
      </main>
    </div>
  );
}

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
    <div className="min-h-screen bg-[#121212] text-white">
      <StudentNavbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Link
          to="/paths"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Learning Paths
        </Link>

        {loading ? (
          <div className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-8 animate-pulse space-y-4">
            <div className="h-6 w-40 bg-zinc-800 rounded" />
            <div className="h-8 w-2/3 bg-zinc-800 rounded" />
            <div className="h-16 w-full bg-zinc-900 rounded" />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
            {error}
          </div>
        ) : pathData ? (
          <>
            <section className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <span className="inline-flex items-center rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-0.5 text-xs font-medium text-zinc-300 font-mono">
                      {pathData.category}
                    </span>
                    <span className="inline-flex items-center rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-zinc-300">
                      {pathData.difficulty}
                    </span>
                    {pathData.isActive && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Active Path
                      </span>
                    )}
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-bold text-white">
                    {pathData.title}
                  </h1>
                  <p className="mt-2 text-sm sm:text-base text-zinc-400 leading-relaxed">
                    {pathData.description}
                  </p>
                </div>

                {!pathData.isActive && (
                  <button
                    type="button"
                    disabled={selecting}
                    onClick={handleSetActive}
                    className="inline-flex items-center justify-center rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-60 transition shrink-0"
                  >
                    {selecting ? 'Activating...' : 'Set as Active Path'}
                  </button>
                )}
              </div>

              <div className="pt-4 border-t border-zinc-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-zinc-300">
                  <div className="flex flex-wrap items-center gap-6">
                    <span className="inline-flex items-center gap-2 font-medium">
                      <Layers className="w-4 h-4 text-zinc-400" />
                      {pathData.stages.length} Stages
                    </span>
                    <span className="inline-flex items-center gap-2 font-medium">
                      <BookOpen className="w-4 h-4 text-emerald-400" />
                      {pathData.completedCount} / {pathData.totalTopics} Topics Completed
                    </span>
                  </div>
                  <span className="font-mono text-sm font-semibold text-white">
                    {pathData.completionPercent}%
                  </span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      pathData.completionPercent >= 100 ? 'bg-emerald-400' : 'bg-white'
                    }`}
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
                    className="bg-[#1E1E1E] rounded-xl border border-zinc-800 overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleStage(stage._id)}
                      className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-zinc-800/40 transition-colors"
                    >
                      <div className="flex items-start gap-3.5">
                        <span className="mt-0.5 inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white text-zinc-950 text-xs font-bold shrink-0">
                          {stage.order}
                        </span>
                        <div>
                          <h2 className="text-lg font-semibold text-white">{stage.title}</h2>
                          {stage.description && (
                            <p className="mt-0.5 text-sm text-zinc-400">{stage.description}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="hidden sm:inline-flex items-center rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-0.5 text-xs font-medium text-zinc-300 font-mono">
                          {stageCompleted}/{stage.topics.length} done
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-zinc-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-zinc-400" />
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-zinc-800 divide-y divide-zinc-800">
                        {stage.topics.length === 0 ? (
                          <p className="px-6 py-4 text-sm text-zinc-400">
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
                                    ? 'bg-zinc-800/45'
                                    : isLocked
                                      ? 'bg-zinc-900/50'
                                      : 'hover:bg-zinc-800/30'
                                }`}
                              >
                                <div className="space-y-2">
                                  <div className="flex flex-wrap items-center gap-2.5">
                                    <span className="font-mono text-xs font-semibold text-zinc-200 bg-zinc-800 border border-zinc-700 px-2 py-0.5 rounded">
                                      {stage.order}.{topic.order}
                                    </span>
                                    <h3
                                      className={`text-base font-semibold ${
                                        isLocked ? 'text-zinc-500' : 'text-white'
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
                                      <span className="inline-flex items-center rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-zinc-950">
                                        Recommended
                                      </span>
                                    )}
                                  </div>

                                  {topic.description && (
                                    <p className="text-sm text-zinc-400">{topic.description}</p>
                                  )}

                                  <div className="flex flex-wrap items-center gap-2 pt-1">
                                    <span className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-xs font-medium text-zinc-300">
                                      <Link2 className="w-3.5 h-3.5 text-zinc-400" />
                                      {topic.resources?.length || 0}{' '}
                                      {topic.resources?.length === 1 ? 'resource' : 'resources'}
                                    </span>
                                    <span className="inline-flex items-center rounded-md border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-xs font-mono text-zinc-300">
                                      Pass: {topic.passingScore}%
                                    </span>

                                    {topic.prerequisites?.length > 0 ? (
                                      <span
                                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium ${
                                          topic.isUnlocked
                                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                                            : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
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
                                      <span className="inline-flex items-center rounded-md bg-zinc-900 border border-zinc-700 px-2 py-0.5 text-xs font-medium text-zinc-300">
                                        No prerequisites
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <Link
                                  to={`/topics/${topic._id}`}
                                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition shrink-0 ${
                                    isLocked
                                      ? 'bg-zinc-800 text-zinc-300 border border-zinc-700 hover:bg-zinc-700 hover:text-white'
                                      : 'bg-white text-zinc-950 hover:bg-zinc-200'
                                  }`}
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

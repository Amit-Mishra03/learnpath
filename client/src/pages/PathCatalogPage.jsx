import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Compass, Layers, Search } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StudentNavbar from '../components/StudentNavbar';

export default function PathCatalogPage() {
  const { refreshUser } = useAuth();
  const toast = useToast();
  const [paths, setPaths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectingId, setSelectingId] = useState(null);
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');

  useEffect(() => {
    let active = true;

    async function fetchPaths() {
      try {
        const res = await api.get('/paths');
        if (active) {
          setPaths(res.data.paths || []);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Failed to load learning paths.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchPaths();
    return () => {
      active = false;
    };
  }, []);

  const handleSelectActivePath = async (pathId) => {
    setSelectingId(pathId);
    setError('');
    try {
      const res = await api.post('/progress/select-path', { pathId });
      setPaths((prev) =>
        prev.map((p) => ({
          ...p,
          isActive: p._id === pathId,
        }))
      );
      await refreshUser();
      toast.success(res.data.message || 'Active learning path updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not set active learning path.');
    } finally {
      setSelectingId(null);
    }
  };

  const filteredPaths = useMemo(() => {
    const query = search.trim().toLowerCase();
    return paths.filter((path) => {
      const matchesDifficulty =
        difficultyFilter === 'All' || path.difficulty === difficultyFilter;
      const matchesQuery =
        !query ||
        path.title.toLowerCase().includes(query) ||
        path.description.toLowerCase().includes(query) ||
        path.category.toLowerCase().includes(query);
      return matchesDifficulty && matchesQuery;
    });
  }, [paths, search, difficultyFilter]);

  return (
    <div className="min-h-screen bg-[#121212] text-white">
      <StudentNavbar />

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
              <Compass className="w-4 h-4 text-white" />
              Learning Path Catalog
            </div>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Select a Learning Path
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Choose an active track for your dashboard or explore stages and prerequisites.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search paths..."
                className="w-full sm:w-56 rounded-lg border border-zinc-700 bg-zinc-900 pl-9 pr-3 py-2 text-sm text-white placeholder-zinc-400 focus:border-white focus:outline-none focus:ring-1 focus:ring-white transition-colors"
              />
            </div>

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              aria-label="Filter by difficulty"
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-white focus:outline-none focus:ring-1 focus:ring-white transition-colors"
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-950/50 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-6 animate-pulse space-y-4"
              >
                <div className="h-5 w-28 bg-zinc-800 rounded" />
                <div className="h-6 w-2/3 bg-zinc-800 rounded" />
                <div className="h-12 w-full bg-zinc-900 rounded" />
              </div>
            ))}
          </div>
        ) : filteredPaths.length === 0 ? (
          <div className="bg-[#1E1E1E] rounded-xl border border-zinc-700/70 p-10 text-center">
            <BookOpen className="w-10 h-10 text-zinc-500 mx-auto mb-3" />
            <h2 className="text-lg font-semibold text-white">No learning paths found</h2>
            <p className="mt-1 text-sm text-zinc-400">
              {paths.length === 0
                ? 'Run the database seed script (npm run seed in /server) to populate sample paths.'
                : 'Try adjusting your search or difficulty filter.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPaths.map((path) => (
              <article
                key={path._id}
                className={`bg-[#1E1E1E] rounded-xl border p-6 transition-all flex flex-col justify-between ${
                  path.isActive
                    ? 'border-white/50 ring-1 ring-white/20'
                    : 'border-zinc-700/70 hover:border-zinc-500'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-300 font-mono">
                      {path.category}
                    </span>
                    <div className="flex items-center gap-2">
                      {path.isActive && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Active Path
                        </span>
                      )}
                      <span className="inline-flex items-center rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-zinc-300">
                        {path.difficulty}
                      </span>
                    </div>
                  </div>

                  <h2 className="text-xl font-semibold text-white">{path.title}</h2>
                  <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                    {path.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4 text-xs font-medium text-zinc-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-zinc-400" />
                      {path.stageCount} {path.stageCount === 1 ? 'Stage' : 'Stages'}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-zinc-400" />
                      {path.topicCount} {path.topicCount === 1 ? 'Topic' : 'Topics'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {!path.isActive && (
                      <button
                        type="button"
                        disabled={selectingId === path._id}
                        onClick={() => handleSelectActivePath(path._id)}
                        className="inline-flex items-center rounded-lg bg-zinc-800 text-white border border-zinc-700 px-3 py-2 text-sm font-medium hover:bg-zinc-700 disabled:opacity-50 transition"
                      >
                        {selectingId === path._id ? 'Setting...' : 'Set Active'}
                      </button>
                    )}

                    <Link
                      to={`/paths/${path._id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition"
                    >
                      Explore Path
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

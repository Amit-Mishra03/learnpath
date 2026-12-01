import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileQuestion,
  FolderKanban,
  Layers,
  Link2,
  Users,
} from 'lucide-react';

export default function AdminOverviewTab({
  stats,
  loading,
  onNavigate,
  onOpenStudents,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <div
            key={n}
            className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-5 h-32 animate-pulse"
          />
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: 'Total Students',
      value: stats?.totalStudents ?? 0,
      icon: Users,
      accent: 'bg-white/10 text-white border border-zinc-700',
      sub: 'Registered learners',
      hint: 'View students',
      onClick: onOpenStudents,
    },
    {
      label: 'Learning Paths',
      value: stats?.totalPaths ?? 0,
      icon: FolderKanban,
      accent: 'bg-zinc-800 text-zinc-200 border border-zinc-700',
      sub: `${stats?.totalStages ?? 0} total stages`,
      tab: 'paths',
    },
    {
      label: 'Total Topics',
      value: stats?.totalTopics ?? 0,
      icon: BookOpen,
      accent: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
      sub: `${stats?.totalResources ?? 0} curated resources`,
      tab: 'stages-topics',
    },
    {
      label: 'Topic Completions',
      value: stats?.totalCompletions ?? 0,
      icon: CheckCircle2,
      accent: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
      sub: 'Completed student topics',
    },
    {
      label: 'Quiz Attempts',
      value: stats?.totalQuizAttempts ?? 0,
      icon: ClipboardCheck,
      accent: 'bg-zinc-800 text-zinc-200 border border-zinc-700',
      sub: `${stats?.totalQuizzes ?? 0} active quizzes`,
      tab: 'quizzes',
    },
    {
      label: 'Average Quiz Score',
      value: `${stats?.averageQuizScore ?? 0}%`,
      icon: Award,
      accent: 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
      sub: 'Across all attempts',
    },
    {
      label: 'Curated Resources',
      value: stats?.totalResources ?? 0,
      icon: Link2,
      accent: 'bg-zinc-800 text-zinc-200 border border-zinc-700',
      sub: 'Videos, docs & practice',
      tab: 'resources',
    },
    {
      label: 'Topic Quizzes',
      value: stats?.totalQuizzes ?? 0,
      icon: FileQuestion,
      accent: 'bg-zinc-800 text-zinc-200 border border-zinc-700',
      sub: 'Assessments configured',
      tab: 'quizzes',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Platform Overview</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Live curriculum metrics and student assessment statistics across LearnPath.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const clickable = Boolean(card.onClick || card.tab);
          const handleClick = () => {
            if (card.onClick) card.onClick();
            else if (card.tab) onNavigate(card.tab);
          };

          return (
            <div
              key={card.label}
              role={clickable ? 'button' : undefined}
              tabIndex={clickable ? 0 : undefined}
              onClick={clickable ? handleClick : undefined}
              onKeyDown={
                clickable
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleClick();
                      }
                    }
                  : undefined
              }
              className={`bg-[#1E1E1E] rounded-xl border border-zinc-800 p-5 transition ${
                clickable
                  ? 'cursor-pointer hover:border-zinc-500 hover:bg-zinc-800/70'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {card.label}
                </span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-white font-mono">{card.value}</p>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <p className="text-xs text-zinc-400">{card.sub}</p>
                {card.hint && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-white">
                    {card.hint}
                    <ArrowRight className="w-3 h-3" />
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-[#1E1E1E] rounded-xl border border-zinc-800 p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-white mb-4">
          <Layers className="w-4 h-4 text-zinc-300" />
          Quick Content Actions
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('paths')}
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 transition"
          >
            Manage Learning Paths
          </button>
          <button
            type="button"
            onClick={() => onNavigate('stages-topics')}
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 transition"
          >
            Manage Stages &amp; Prerequisites
          </button>
          <button
            type="button"
            onClick={() => onNavigate('resources')}
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 transition"
          >
            Manage Resources
          </button>
          <button
            type="button"
            onClick={() => onNavigate('quizzes')}
            className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 transition"
          >
            Manage Quizzes
          </button>
        </div>
      </div>
    </div>
  );
}

import {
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

export default function AdminOverviewTab({ stats, loading, onNavigate }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div
            key={n}
            className="bg-white rounded-xl border border-[#E2E8F0] p-5 h-28 animate-pulse"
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
      accent: 'text-[#2563EB] bg-blue-50',
      sub: 'Registered learners',
    },
    {
      label: 'Learning Paths',
      value: stats?.totalPaths ?? 0,
      icon: FolderKanban,
      accent: 'text-[#2563EB] bg-blue-50',
      sub: `${stats?.totalStages ?? 0} total stages`,
      tab: 'paths',
    },
    {
      label: 'Total Topics',
      value: stats?.totalTopics ?? 0,
      icon: BookOpen,
      accent: 'text-[#10B981] bg-emerald-50',
      sub: `${stats?.totalResources ?? 0} curated resources`,
      tab: 'stages-topics',
    },
    {
      label: 'Topic Completions',
      value: stats?.totalCompletions ?? 0,
      icon: CheckCircle2,
      accent: 'text-[#10B981] bg-emerald-50',
      sub: 'Completed student topics',
    },
    {
      label: 'Quiz Attempts',
      value: stats?.totalQuizAttempts ?? 0,
      icon: ClipboardCheck,
      accent: 'text-[#2563EB] bg-blue-50',
      sub: `${stats?.totalQuizzes ?? 0} active quizzes`,
      tab: 'quizzes',
    },
    {
      label: 'Average Quiz Score',
      value: `${stats?.averageQuizScore ?? 0}%`,
      icon: Award,
      accent: 'text-[#F59E0B] bg-amber-50',
      sub: 'Across all attempts',
    },
    {
      label: 'Curated Resources',
      value: stats?.totalResources ?? 0,
      icon: Link2,
      accent: 'text-slate-700 bg-slate-100',
      sub: 'Videos, docs & practice',
      tab: 'resources',
    },
    {
      label: 'Topic Quizzes',
      value: stats?.totalQuizzes ?? 0,
      icon: FileQuestion,
      accent: 'text-[#2563EB] bg-blue-50',
      sub: 'Assessments configured',
      tab: 'quizzes',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Overview</h1>
        <p className="mt-1 text-sm text-slate-600">
          Live curriculum metrics and student assessment statistics across LearnPath.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              onClick={() => card.tab && onNavigate(card.tab)}
              className={`bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm ${
                card.tab ? 'cursor-pointer hover:border-[#2563EB] transition-colors' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {card.label}
                </span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${card.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-slate-900 font-mono">{card.value}</p>
              <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-3">
          <Layers className="w-4 h-4 text-[#2563EB]" />
          Quick Content Actions
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('paths')}
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-[#2563EB] hover:text-[#2563EB]"
          >
            Manage Learning Paths
          </button>
          <button
            type="button"
            onClick={() => onNavigate('stages-topics')}
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-[#2563EB] hover:text-[#2563EB]"
          >
            Manage Stages &amp; Prerequisites
          </button>
          <button
            type="button"
            onClick={() => onNavigate('resources')}
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-[#2563EB] hover:text-[#2563EB]"
          >
            Manage Resources
          </button>
          <button
            type="button"
            onClick={() => onNavigate('quizzes')}
            className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-[#2563EB] hover:text-[#2563EB]"
          >
            Manage Quizzes
          </button>
        </div>
      </div>
    </div>
  );
}

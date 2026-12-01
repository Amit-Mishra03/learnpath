import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Award, Compass, Sparkles } from 'lucide-react';

const STYLE_BY_TYPE = {
  weak_area_revision: {
    borderAccent: 'border-l-4 border-l-amber-400',
    badge: 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
    icon: AlertTriangle,
    iconWrap: 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
  },
  path_complete: {
    borderAccent: 'border-l-4 border-l-emerald-400',
    badge: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
    icon: Award,
    iconWrap: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  },
  select_path: {
    borderAccent: 'border-l-4 border-l-white',
    badge: 'bg-zinc-800 text-zinc-300 border border-zinc-700',
    icon: Compass,
    iconWrap: 'bg-zinc-800 text-white border border-zinc-700',
  },
  default: {
    borderAccent: 'border-l-4 border-l-white',
    badge: 'bg-zinc-800 text-zinc-200 border border-zinc-700',
    icon: Sparkles,
    iconWrap: 'bg-zinc-800 text-white border border-zinc-700',
  },
};

export default function RecommendationBanner({ recommendation }) {
  if (!recommendation) return null;

  const style = STYLE_BY_TYPE[recommendation.type] || STYLE_BY_TYPE.default;
  const Icon = style.icon;

  const heading =
    recommendation.type === 'weak_area_revision' && recommendation.topic
      ? `Revision Needed: ${recommendation.topic.title}`
      : recommendation.topic
        ? `Next Recommended: ${recommendation.topic.title}`
        : recommendation.type === 'path_complete' && recommendation.path
          ? `Completed: ${recommendation.path.title}`
          : 'Recommended Next Step';

  return (
    <section
      aria-label="Recommended Next Step"
      className={`rounded-xl bg-[#1E1E1E] border border-zinc-700/80 p-6 ${style.borderAccent}`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${style.iconWrap}`}
          >
            <Icon className="w-5 h-5" />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
              >
                {recommendation.badge}
              </span>
              {recommendation.topic?.stageTitle && (
                <span className="text-xs font-medium text-zinc-400">
                  {recommendation.topic.stageTitle}
                </span>
              )}
              <span className="text-[11px] font-mono text-zinc-500">
                {recommendation.ruleTriggered}
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-semibold text-white">{heading}</h2>
            <p className="text-sm text-zinc-300 leading-relaxed">{recommendation.reason}</p>
          </div>
        </div>

        <Link
          to={recommendation.ctaPath || '/paths'}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition shrink-0"
        >
          <span>{recommendation.ctaLabel || 'Open Topic'}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}

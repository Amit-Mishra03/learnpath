import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Award, Compass, Sparkles } from 'lucide-react';

const STYLE_BY_TYPE = {
  weak_area_revision: {
    container: 'bg-amber-50/70 border-amber-200',
    badge: 'bg-[#F59E0B] text-white',
    button: 'bg-[#F59E0B] hover:bg-amber-600 text-white',
    icon: AlertTriangle,
    iconWrap: 'bg-amber-100 text-amber-700',
  },
  path_complete: {
    container: 'bg-emerald-50/70 border-emerald-200',
    badge: 'bg-[#10B981] text-white',
    button: 'bg-[#10B981] hover:bg-emerald-600 text-white',
    icon: Award,
    iconWrap: 'bg-emerald-100 text-[#10B981]',
  },
  select_path: {
    container: 'bg-blue-50/60 border-blue-200',
    badge: 'bg-[#2563EB] text-white',
    button: 'bg-[#2563EB] hover:bg-blue-700 text-white',
    icon: Compass,
    iconWrap: 'bg-blue-100 text-[#2563EB]',
  },
  default: {
    container: 'bg-blue-50/60 border-blue-200',
    badge: 'bg-[#2563EB] text-white',
    button: 'bg-[#2563EB] hover:bg-blue-700 text-white',
    icon: Sparkles,
    iconWrap: 'bg-blue-100 text-[#2563EB]',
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
      className={`rounded-2xl border p-6 shadow-sm ${style.container}`}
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
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${style.badge}`}
              >
                {recommendation.badge}
              </span>
              {recommendation.topic?.stageTitle && (
                <span className="text-xs font-medium text-slate-600">
                  {recommendation.topic.stageTitle}
                </span>
              )}
              <span className="text-[11px] font-mono text-slate-400">
                {recommendation.ruleTriggered}
              </span>
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-slate-900">{heading}</h2>
            <p className="text-sm text-slate-700 leading-relaxed">{recommendation.reason}</p>
          </div>
        </div>

        <Link
          to={recommendation.ctaPath || '/paths'}
          className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold shadow-sm transition-colors shrink-0 ${style.button}`}
        >
          <span>{recommendation.ctaLabel || 'Open Topic'}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}

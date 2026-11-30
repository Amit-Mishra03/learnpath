import { AlertTriangle, CheckCircle2, Clock, Lock, Sparkles } from 'lucide-react';

export default function TopicStatusBadge({ status, isUnlocked = true, needsRevision = false }) {
  if (needsRevision) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-[#F59E0B]">
        <AlertTriangle className="w-3.5 h-3.5" />
        Needs Revision
      </span>
    );
  }

  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-[#10B981]">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Completed
      </span>
    );
  }

  if (!isUnlocked) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-[#94A3B8]">
        <Lock className="w-3.5 h-3.5" />
        Locked
      </span>
    );
  }

  if (status === 'in_progress') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#2563EB]">
        <Clock className="w-3.5 h-3.5" />
        In Progress
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-[#2563EB]">
      <Sparkles className="w-3.5 h-3.5" />
      Eligible
    </span>
  );
}

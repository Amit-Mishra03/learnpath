import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Building2,
  CheckCircle2,
  Mail,
  Phone,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';
import api from '../../api/axios';

function formatJoinedDate(dateValue) {
  if (!dateValue) return '—';
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function RegisteredStudentsModal({ open, onClose }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const fetchStudents = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/admin/students');
      setStudents(res.data?.students || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load registered students.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    fetchStudents();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => {
      const haystack = [
        s.name,
        s.email,
        s.phone,
        s.learningGoal,
        s.activePathId?.title,
        s.enrollment?.enrollmentNumber,
        s.enrollment?.institution,
        s.enrollment?.department,
        s.enrollment?.semester,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [students, search]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="registered-students-title"
    >
      <div
        className="bg-[#1E1E1E] border border-zinc-800 rounded-2xl w-full max-w-5xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-zinc-800 bg-[#181818]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 id="registered-students-title" className="text-base font-bold text-white">
                  Registered Students
                </h2>
                <span className="inline-flex items-center rounded-full border border-zinc-700 bg-zinc-800 px-2.5 py-0.5 font-mono text-xs text-zinc-300">
                  {students.length} total
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Inspect enrolled learners, academic details, active paths, and completed topics.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close registered students modal"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="px-6 py-3.5 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center gap-3 bg-[#1E1E1E]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, enrollment #, institution, department, or path..."
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 pl-9 pr-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-white focus:ring-1 focus:ring-white outline-none"
            />
          </div>

          <button
            type="button"
            onClick={fetchStudents}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-700 disabled:opacity-50 transition shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((row) => (
                <div
                  key={row}
                  className="h-14 rounded-xl border border-zinc-800 bg-zinc-900/60 animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-sm text-red-400">{error}</p>
              <button
                type="button"
                onClick={fetchStudents}
                className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 transition"
              >
                Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-medium text-white">
                {search.trim()
                  ? 'No students match your search query.'
                  : 'No registered students found yet.'}
              </p>
              {search.trim() && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="text-xs text-zinc-400 hover:text-white underline underline-offset-4"
                >
                  Clear search filter
                </button>
              )}
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-900/90 border-b border-zinc-800 text-xs font-semibold uppercase text-zinc-400 sticky top-0">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Enrollment</th>
                  <th className="px-5 py-3">Active Path &amp; Goal</th>
                  <th className="px-5 py-3">Completed</th>
                  <th className="px-5 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {filtered.map((student) => {
                  const enrollment = student.enrollment || {};
                  const deptSem = [enrollment.department, enrollment.semester]
                    .filter(Boolean)
                    .join(' · ');

                  return (
                    <tr key={student._id} className="hover:bg-zinc-800/50 transition-colors">
                      <td className="px-5 py-3.5 align-top">
                        <p className="font-semibold text-white">{student.name}</p>
                        <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-zinc-400">
                          <Mail className="w-3 h-3 shrink-0" />
                          <span>{student.email}</span>
                        </p>
                        {student.phone && (
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-500">
                            <Phone className="w-3 h-3 shrink-0" />
                            <span>{student.phone}</span>
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-3.5 align-top">
                        {enrollment.enrollmentNumber || enrollment.institution || deptSem ? (
                          <div className="space-y-0.5">
                            {enrollment.enrollmentNumber && (
                              <p className="font-mono text-xs font-medium text-zinc-200">
                                {enrollment.enrollmentNumber}
                              </p>
                            )}
                            {enrollment.institution && (
                              <p className="flex items-center gap-1 text-xs text-zinc-400">
                                <Building2 className="w-3 h-3 shrink-0" />
                                <span>{enrollment.institution}</span>
                              </p>
                            )}
                            {deptSem && <p className="text-xs text-zinc-500">{deptSem}</p>}
                          </div>
                        ) : (
                          <span className="text-xs text-zinc-500">Not provided</span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 align-top">
                        <div className="space-y-1">
                          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-white">
                            <BookOpen className="w-3 h-3 text-zinc-400 shrink-0" />
                            <span>{student.activePathId?.title || 'No active path'}</span>
                          </p>
                          {student.learningGoal && (
                            <p className="text-xs text-zinc-400">
                              Goal: {student.learningGoal}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-3.5 align-top whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" />
                          {student.completedTopicsCount ?? 0} topics
                        </span>
                      </td>

                      <td className="px-5 py-3.5 align-top whitespace-nowrap text-xs text-zinc-400">
                        {formatJoinedDate(student.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

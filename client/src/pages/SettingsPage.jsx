import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  RefreshCw,
  Save,
  User,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StudentNavbar from '../components/StudentNavbar';
import { getUserInitials } from '../utils/userDisplay';

const DEPARTMENTS = ['CSE', 'IT', 'ECE', 'ME', 'Other'];
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

const TABS = [
  { id: 'personal', label: 'Personal Details', icon: User },
  { id: 'enrollment', label: 'Enrollment Details', icon: GraduationCap },
  { id: 'security', label: 'Security', icon: Lock },
];

export default function SettingsPage() {
  const { updateUser, refreshUser } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('personal');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [paths, setPaths] = useState([]);
  const [email, setEmail] = useState('');
  const [avatarError, setAvatarError] = useState(false);

  const [personalForm, setPersonalForm] = useState({
    name: '',
    phone: '',
    bio: '',
    avatarUrl: '',
  });

  const [enrollmentForm, setEnrollmentForm] = useState({
    enrollmentNumber: '',
    institution: '',
    department: 'CSE',
    semester: 1,
    learningGoal: '',
    activePathId: '',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [settingsRes, pathsRes] = await Promise.all([
        api.get('/users/me/settings'),
        api.get('/paths'),
      ]);

      const profile = settingsRes.data?.user || {};
      const resolvedActivePathId =
        profile.activePathId && typeof profile.activePathId === 'object'
          ? profile.activePathId._id
          : profile.activePathId;

      setEmail(profile.email || '');
      setAvatarError(false);
      setPersonalForm({
        name: profile.name || '',
        phone: profile.phone || '',
        bio: profile.bio || '',
        avatarUrl: profile.avatarUrl || '',
      });

      const enrollment = profile.enrollment || {};
      setEnrollmentForm({
        enrollmentNumber: enrollment.enrollmentNumber || '',
        institution: enrollment.institution || '',
        department: enrollment.department || 'CSE',
        semester: enrollment.semester ?? 1,
        learningGoal: profile.learningGoal || '',
        activePathId: resolvedActivePathId ? String(resolvedActivePathId) : '',
      });

      setPaths(pathsRes.data?.paths || []);
    } catch (err) {
      setLoadError(err.response?.data?.message || 'Failed to load settings. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    setFeedback(null);
  };

  const handlePersonalSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!personalForm.name.trim()) {
      setFeedback({ type: 'error', message: 'Full name is required.' });
      return;
    }

    setSaving(true);
    try {
      const res = await api.put('/users/me/personal', {
        name: personalForm.name.trim(),
        phone: personalForm.phone.trim(),
        bio: personalForm.bio,
        avatarUrl: personalForm.avatarUrl.trim(),
      });
      updateUser(res.data.user);
      const msg = res.data.message || 'Personal details saved.';
      setFeedback({ type: 'success', message: msg });
      toast.success(msg);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Unable to update personal details.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEnrollmentSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    setSaving(true);
    try {
      const res = await api.put('/users/me/enrollment', {
        enrollmentNumber: enrollmentForm.enrollmentNumber.trim(),
        institution: enrollmentForm.institution.trim(),
        department: enrollmentForm.department,
        semester: Number(enrollmentForm.semester),
        learningGoal: enrollmentForm.learningGoal.trim(),
        activePathId: enrollmentForm.activePathId || null,
      });
      updateUser(res.data.user);
      await refreshUser();
      const msg = res.data.message || 'Enrollment details saved.';
      setFeedback({ type: 'success', message: msg });
      toast.success(msg);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Unable to update enrollment details.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      setFeedback({
        type: 'error',
        message: 'Current password and new password are required.',
      });
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setFeedback({
        type: 'error',
        message: 'New password must be at least 8 characters long.',
      });
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setFeedback({
        type: 'error',
        message: 'New password and confirmation do not match.',
      });
      return;
    }

    setSaving(true);
    try {
      const res = await api.put('/users/me/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      const msg = res.data.message || 'Password updated successfully.';
      setFeedback({ type: 'success', message: msg });
      toast.success(msg);
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Unable to update password.',
      });
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder-zinc-400 focus:border-white focus:outline-none focus:ring-1 focus:ring-white transition-colors';
  const primaryButtonClass =
    'inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-zinc-900 hover:bg-zinc-200 transition disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <div className="min-h-screen bg-[#121212] text-white">
      <StudentNavbar />

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <header>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Account Settings
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage your personal details, academic enrollment, and security.
          </p>
        </header>

        {/* Mobile Horizontal Tabs */}
        <div className="lg:hidden bg-[#1E1E1E] rounded-xl border border-zinc-700/70 p-1.5 flex gap-1 overflow-x-auto">
          {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => switchTab(id)}
                className={`flex-1 min-w-[130px] inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-zinc-800 text-white border border-zinc-600'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Two-Column Desktop Workspace */}
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Desktop Sidebar Tabs */}
          <aside className="hidden lg:block w-64 shrink-0 bg-[#1E1E1E] border border-zinc-700/70 rounded-xl p-2">
            <nav className="space-y-1" aria-label="Settings sections">
              {TABS.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => switchTab(id)}
                    className={`w-full flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-left transition-colors ${
                      isActive
                        ? 'bg-zinc-800 text-white border-l-2 border-white'
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50 border-l-2 border-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Right Form Card */}
          <section className="flex-1 w-full space-y-5">
            {feedback && (
              <div
                role="status"
                className={`rounded-xl border p-4 flex items-start gap-2.5 text-sm ${
                  feedback.type === 'error'
                    ? 'border-red-500/40 bg-red-950/50 text-red-300'
                    : 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300'
                }`}
              >
                {feedback.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}

            {loading ? (
              <div className="bg-[#1E1E1E] rounded-xl border border-zinc-700/70 p-12 flex flex-col items-center justify-center gap-3">
                <div className="h-9 w-9 animate-spin rounded-full border-4 border-zinc-700 border-t-white" />
                <p className="text-sm font-medium text-zinc-300">Loading your settings...</p>
              </div>
            ) : loadError ? (
              <div className="bg-[#1E1E1E] rounded-xl border border-red-500/40 p-8 text-center space-y-4">
                <AlertCircle className="w-10 h-10 text-red-400 mx-auto" />
                <div>
                  <h2 className="text-base font-bold text-white">Unable to load settings</h2>
                  <p className="mt-1 text-sm text-zinc-400">{loadError}</p>
                </div>
                <button
                  type="button"
                  onClick={loadSettings}
                  className={primaryButtonClass}
                >
                  <RefreshCw className="w-4 h-4" />
                  Retry
                </button>
              </div>
            ) : activeTab === 'personal' ? (
              <form
                onSubmit={handlePersonalSubmit}
                className="bg-[#1E1E1E] rounded-xl border border-zinc-700/70 p-6 sm:p-8"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 mb-6 border-b border-zinc-700/70">
                  <div className="w-16 h-16 rounded-full bg-zinc-800 border border-zinc-600 text-white flex items-center justify-center text-xl font-bold overflow-hidden shrink-0">
                    {personalForm.avatarUrl && !avatarError ? (
                      <img
                        src={personalForm.avatarUrl}
                        alt={personalForm.name || 'Student avatar'}
                        onError={() => setAvatarError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{getUserInitials(personalForm.name)}</span>
                    )}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      {personalForm.name || 'Student Profile'}
                    </h2>
                    <p className="text-sm text-zinc-400">{email}</p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="settings-name"
                        className="block text-sm font-medium text-zinc-300 mb-1.5"
                      >
                        Full Name <span className="text-red-400">*</span>
                      </label>
                      <input
                        id="settings-name"
                        type="text"
                        required
                        value={personalForm.name}
                        onChange={(e) =>
                          setPersonalForm((prev) => ({ ...prev, name: e.target.value }))
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="settings-phone"
                        className="block text-sm font-medium text-zinc-300 mb-1.5"
                      >
                        Phone Number
                      </label>
                      <input
                        id="settings-phone"
                        type="tel"
                        value={personalForm.phone}
                        onChange={(e) =>
                          setPersonalForm((prev) => ({ ...prev, phone: e.target.value }))
                        }
                        placeholder="+91 9876543210"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="settings-email"
                        className="block text-sm font-medium text-zinc-300 mb-1.5"
                      >
                        Email Address{' '}
                        <span className="text-xs text-zinc-400">(locked)</span>
                      </label>
                      <div className="relative">
                        <input
                          id="settings-email"
                          type="email"
                          value={email}
                          readOnly
                          disabled
                          className="w-full rounded-lg border border-zinc-800 bg-zinc-950/80 pl-3.5 pr-10 py-2.5 text-sm text-zinc-400 cursor-not-allowed"
                        />
                        <Lock className="w-4 h-4 text-zinc-500 absolute right-3 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="settings-avatar"
                        className="block text-sm font-medium text-zinc-300 mb-1.5"
                      >
                        Avatar URL
                      </label>
                      <input
                        id="settings-avatar"
                        type="url"
                        value={personalForm.avatarUrl}
                        onChange={(e) => {
                          setAvatarError(false);
                          setPersonalForm((prev) => ({ ...prev, avatarUrl: e.target.value }));
                        }}
                        placeholder="https://example.com/avatar.png"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="settings-bio"
                        className="block text-sm font-medium text-zinc-300"
                      >
                        Short Bio
                      </label>
                      <span className="text-xs font-mono text-zinc-400">
                        {personalForm.bio.length}/300
                      </span>
                    </div>
                    <textarea
                      id="settings-bio"
                      rows={3}
                      maxLength={300}
                      value={personalForm.bio}
                      onChange={(e) =>
                        setPersonalForm((prev) => ({ ...prev, bio: e.target.value }))
                      }
                      placeholder="Tell us about your interests and projects..."
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="border-t border-zinc-700/70 pt-5 mt-6 flex justify-end">
                  <button type="submit" disabled={saving} className={primaryButtonClass}>
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : activeTab === 'enrollment' ? (
              <form
                onSubmit={handleEnrollmentSubmit}
                className="bg-[#1E1E1E] rounded-xl border border-zinc-700/70 p-6 sm:p-8"
              >
                <div className="pb-5 mb-6 border-b border-zinc-700/70">
                  <h2 className="text-lg font-bold text-white">Enrollment Details</h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Update your academic details, learning goal, and active curriculum track.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="settings-enrollment-no"
                      className="block text-sm font-medium text-zinc-300 mb-1.5"
                    >
                      Enrollment / Roll Number
                    </label>
                    <input
                      id="settings-enrollment-no"
                      type="text"
                      value={enrollmentForm.enrollmentNumber}
                      onChange={(e) =>
                        setEnrollmentForm((prev) => ({
                          ...prev,
                          enrollmentNumber: e.target.value,
                        }))
                      }
                      placeholder="e.g., 22CSE045"
                      className={`${inputClass} font-mono`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="settings-institution"
                      className="block text-sm font-medium text-zinc-300 mb-1.5"
                    >
                      Institution / College
                    </label>
                    <input
                      id="settings-institution"
                      type="text"
                      value={enrollmentForm.institution}
                      onChange={(e) =>
                        setEnrollmentForm((prev) => ({ ...prev, institution: e.target.value }))
                      }
                      placeholder="e.g., National Institute of Engineering"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="settings-department"
                      className="block text-sm font-medium text-zinc-300 mb-1.5"
                    >
                      Department / Branch
                    </label>
                    <select
                      id="settings-department"
                      value={enrollmentForm.department}
                      onChange={(e) =>
                        setEnrollmentForm((prev) => ({ ...prev, department: e.target.value }))
                      }
                      className={inputClass}
                    >
                      {!DEPARTMENTS.includes(enrollmentForm.department) &&
                        enrollmentForm.department && (
                          <option value={enrollmentForm.department}>
                            {enrollmentForm.department}
                          </option>
                        )}
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="settings-semester"
                      className="block text-sm font-medium text-zinc-300 mb-1.5"
                    >
                      Current Semester
                    </label>
                    <select
                      id="settings-semester"
                      value={enrollmentForm.semester}
                      onChange={(e) =>
                        setEnrollmentForm((prev) => ({
                          ...prev,
                          semester: Number(e.target.value),
                        }))
                      }
                      className={inputClass}
                    >
                      {SEMESTERS.map((sem) => (
                        <option key={sem} value={sem}>
                          Semester {sem}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="settings-goal"
                      className="block text-sm font-medium text-zinc-300 mb-1.5"
                    >
                      Learning Goal
                    </label>
                    <input
                      id="settings-goal"
                      type="text"
                      value={enrollmentForm.learningGoal}
                      onChange={(e) =>
                        setEnrollmentForm((prev) => ({
                          ...prev,
                          learningGoal: e.target.value,
                        }))
                      }
                      placeholder="e.g., Full-Stack Web Developer"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="settings-active-path"
                      className="block text-sm font-medium text-zinc-300 mb-1.5"
                    >
                      Active Learning Path
                    </label>
                    <select
                      id="settings-active-path"
                      value={enrollmentForm.activePathId}
                      onChange={(e) =>
                        setEnrollmentForm((prev) => ({
                          ...prev,
                          activePathId: e.target.value,
                        }))
                      }
                      className={inputClass}
                    >
                      <option value="">No active learning path selected</option>
                      {paths.map((path) => (
                        <option key={path._id} value={path._id}>
                          {path.title} ({path.category} · {path.difficulty})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <p className="mt-3 text-xs text-zinc-400">
                  Switching your active learning path preserves all completed topics and quiz
                  attempts from previous paths.
                </p>

                <div className="border-t border-zinc-700/70 pt-5 mt-6 flex justify-end">
                  <button type="submit" disabled={saving} className={primaryButtonClass}>
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <form
                onSubmit={handlePasswordSubmit}
                className="bg-[#1E1E1E] rounded-xl border border-zinc-700/70 p-6 sm:p-8"
              >
                <div className="pb-5 mb-6 border-b border-zinc-700/70">
                  <h2 className="text-lg font-bold text-white">Security &amp; Password</h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Use a strong password of at least 8 characters.
                  </p>
                </div>

                <div className="space-y-4 max-w-md">
                  <div>
                    <label
                      htmlFor="current-password"
                      className="block text-sm font-medium text-zinc-300 mb-1.5"
                    >
                      Current Password
                    </label>
                    <div className="relative">
                      <input
                        id="current-password"
                        type={showPasswords.current ? 'text' : 'password'}
                        autoComplete="current-password"
                        required
                        value={passwordForm.currentPassword}
                        onChange={(e) =>
                          setPasswordForm((prev) => ({
                            ...prev,
                            currentPassword: e.target.value,
                          }))
                        }
                        className={`${inputClass} pr-10`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowPasswords((prev) => ({ ...prev, current: !prev.current }))
                        }
                        aria-label="Toggle current password visibility"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                      >
                        {showPasswords.current ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="new-password"
                      className="block text-sm font-medium text-zinc-300 mb-1.5"
                    >
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        id="new-password"
                        type={showPasswords.next ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        value={passwordForm.newPassword}
                        onChange={(e) =>
                          setPasswordForm((prev) => ({
                            ...prev,
                            newPassword: e.target.value,
                          }))
                        }
                        placeholder="Minimum 8 characters"
                        className={`${inputClass} pr-10`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowPasswords((prev) => ({ ...prev, next: !prev.next }))
                        }
                        aria-label="Toggle new password visibility"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                      >
                        {showPasswords.next ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="confirm-new-password"
                      className="block text-sm font-medium text-zinc-300 mb-1.5"
                    >
                      Confirm New Password
                    </label>
                    <div className="relative">
                      <input
                        id="confirm-new-password"
                        type={showPasswords.confirm ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        value={passwordForm.confirmNewPassword}
                        onChange={(e) =>
                          setPasswordForm((prev) => ({
                            ...prev,
                            confirmNewPassword: e.target.value,
                          }))
                        }
                        className={`${inputClass} pr-10`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowPasswords((prev) => ({ ...prev, confirm: !prev.confirm }))
                        }
                        aria-label="Toggle confirm password visibility"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                      >
                        {showPasswords.confirm ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="border-t border-zinc-700/70 pt-5 mt-6 flex justify-end">
                  <button type="submit" disabled={saving} className={primaryButtonClass}>
                    <Lock className="w-4 h-4" />
                    {saving ? 'Updating...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

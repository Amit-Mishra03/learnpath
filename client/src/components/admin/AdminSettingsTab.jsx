import { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck, User } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const INPUT_CLASS =
  'w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-white focus:ring-1 focus:ring-white outline-none';

export default function AdminSettingsTab() {
  const { user, updateUser } = useAuth();

  const [personalForm, setPersonalForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    avatarUrl: user?.avatarUrl || '',
  });
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [profileRole, setProfileRole] = useState(user?.role || 'admin');
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState(null);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState(null);

  useEffect(() => {
    let active = true;
    const loadSettings = async () => {
      setLoadingProfile(true);
      try {
        const res = await api.get('/users/me/settings');
        if (!active) return;
        const u = res.data?.user;
        if (u) {
          setPersonalForm({
            name: u.name || '',
            phone: u.phone || '',
            bio: u.bio || '',
            avatarUrl: u.avatarUrl || '',
          });
          setProfileEmail(u.email || '');
          setProfileRole(u.role || 'admin');
        }
      } catch (err) {
        if (!active) return;
        setProfileFeedback({
          type: 'error',
          message: err.response?.data?.message || 'Could not load admin profile settings.',
        });
      } finally {
        if (active) setLoadingProfile(false);
      }
    };

    loadSettings();
    return () => {
      active = false;
    };
  }, []);

  const handleSavePersonal = async (e) => {
    e.preventDefault();
    setProfileFeedback(null);

    if (!personalForm.name.trim()) {
      setProfileFeedback({ type: 'error', message: 'Name is required.' });
      return;
    }

    setSavingProfile(true);
    try {
      const res = await api.put('/users/me/personal', {
        name: personalForm.name.trim(),
        phone: personalForm.phone.trim(),
        bio: personalForm.bio,
        avatarUrl: personalForm.avatarUrl.trim(),
      });
      if (res.data?.user) {
        updateUser(res.data.user);
      }
      setProfileFeedback({
        type: 'success',
        message: res.data?.message || 'Admin profile details updated.',
      });
    } catch (err) {
      setProfileFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update admin details.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    setPasswordFeedback(null);

    if (passwordForm.newPassword.length < 8) {
      setPasswordFeedback({
        type: 'error',
        message: 'New password must be at least 8 characters long.',
      });
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
      setPasswordFeedback({
        type: 'error',
        message: 'New password and confirmation do not match.',
      });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await api.put('/users/me/password', {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      });
      setPasswordFeedback({
        type: 'success',
        message: res.data?.message || 'Password updated successfully.',
      });
    } catch (err) {
      setPasswordFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update password.',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-white">Admin Settings</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Manage your administrator account details and security credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Admin Profile Card */}
        <form
          onSubmit={handleSavePersonal}
          className="bg-[#1E1E1E] border border-zinc-800 rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-3 border-b border-zinc-800 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">Admin Details</h2>
                <p className="text-xs text-zinc-400">
                  Update your display name, contact info, and short administrator bio.
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400 uppercase tracking-wide">
              <ShieldCheck className="w-3.5 h-3.5" />
              {profileRole === 'admin' ? 'Administrator' : profileRole}
            </span>
          </div>

          {profileFeedback && (
            <div
              className={`rounded-lg border px-4 py-2.5 text-sm ${
                profileFeedback.type === 'success'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                  : 'border-red-500/30 bg-red-500/10 text-red-400'
              }`}
            >
              {profileFeedback.message}
            </div>
          )}

          {loadingProfile ? (
            <div className="space-y-3">
              <div className="h-10 rounded-lg bg-zinc-900 animate-pulse" />
              <div className="h-10 rounded-lg bg-zinc-900 animate-pulse" />
              <div className="h-24 rounded-lg bg-zinc-900 animate-pulse" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    readOnly
                    disabled
                    value={profileEmail}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-900/70 px-3.5 py-2.5 text-sm text-zinc-400 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Account Role
                  </label>
                  <input
                    type="text"
                    readOnly
                    disabled
                    value={profileRole === 'admin' ? 'Administrator' : profileRole}
                    className="w-full rounded-lg border border-zinc-800 bg-zinc-900/70 px-3.5 py-2.5 text-sm text-zinc-400 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={personalForm.name}
                    onChange={(e) =>
                      setPersonalForm({ ...personalForm, name: e.target.value })
                    }
                    placeholder="Administrator Name"
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={personalForm.phone}
                    onChange={(e) =>
                      setPersonalForm({ ...personalForm, phone: e.target.value })
                    }
                    placeholder="Optional contact number"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Avatar URL
                </label>
                <input
                  type="url"
                  value={personalForm.avatarUrl}
                  onChange={(e) =>
                    setPersonalForm({ ...personalForm, avatarUrl: e.target.value })
                  }
                  placeholder="https://..."
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-zinc-300">Bio</label>
                  <span className="font-mono text-xs text-zinc-400">
                    {personalForm.bio.length}/300
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={300}
                  value={personalForm.bio}
                  onChange={(e) =>
                    setPersonalForm({ ...personalForm, bio: e.target.value })
                  }
                  placeholder="Role description or platform notes..."
                  className={INPUT_CLASS}
                />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-60 transition"
                >
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </>
          )}
        </form>

        {/* Security / Password Card */}
        <form
          onSubmit={handleSavePassword}
          className="bg-[#1E1E1E] border border-zinc-800 rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center gap-2.5 border-b border-zinc-800 pb-4">
            <div className="w-9 h-9 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">Security</h2>
              <p className="text-xs text-zinc-400">
                Change your administrator password. Minimum 8 characters required.
              </p>
            </div>
          </div>

          {passwordFeedback && (
            <div
              className={`rounded-lg border px-4 py-2.5 text-sm ${
                passwordFeedback.type === 'success'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                  : 'border-red-500/30 bg-red-500/10 text-red-400'
              }`}
            >
              {passwordFeedback.message}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Current Password
              </label>
              <div className="relative">
                <input
                  type={showCurrent ? 'text' : 'password'}
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                  }
                  placeholder="Enter current password"
                  className={`${INPUT_CLASS} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((prev) => !prev)}
                  aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition"
                >
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showNew ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                  }
                  placeholder="At least 8 characters"
                  className={`${INPUT_CLASS} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowNew((prev) => !prev)}
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={passwordForm.confirmNewPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      confirmNewPassword: e.target.value,
                    })
                  }
                  placeholder="Re-enter new password"
                  className={`${INPUT_CLASS} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={
                    showConfirm ? 'Hide confirm password' : 'Show confirm password'
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={savingPassword}
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:opacity-60 transition"
            >
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

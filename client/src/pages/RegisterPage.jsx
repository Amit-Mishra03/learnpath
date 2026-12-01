import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  User,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getHomeRouteForRole } from '../components/ProtectedRoute';

const DEPARTMENTS = ['CSE', 'IT', 'ECE', 'ME', 'Other'];
const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    enrollmentNumber: '',
    institution: '',
    department: 'CSE',
    semester: 1,
    learningGoal: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'semester' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedEnrollment = formData.enrollmentNumber.trim();
    const trimmedInstitution = formData.institution.trim();

    if (!trimmedName || !trimmedEmail || !formData.password || !formData.confirmPassword) {
      setError('Please complete all required account fields.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!trimmedEnrollment || !trimmedInstitution) {
      setError('Enrollment / Roll Number and Institution / College Name are required.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        name: trimmedName,
        email: trimmedEmail,
        password: formData.password,
        phone: formData.phone.trim(),
        enrollmentNumber: trimmedEnrollment,
        institution: trimmedInstitution,
        department: formData.department,
        semester: Number(formData.semester),
        learningGoal: formData.learningGoal.trim(),
      });
      navigate(getHomeRouteForRole(user.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-white focus:ring-1 focus:ring-white outline-none transition';

  return (
    <div className="min-h-screen bg-[#121212] flex items-center justify-center px-4 py-10">
      <div className="bg-[#1E1E1E] border border-zinc-800 rounded-2xl shadow-2xl max-w-2xl w-full p-6 sm:p-8">
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-white text-zinc-950 mb-4">
            <BookOpen className="w-6 h-6" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
            LearnPath
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
            Create your student account
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            Set up your profile and academic details to get started.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 rounded-lg bg-red-500/10 border border-red-500/30 p-3.5 text-sm text-red-400"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Section 1: Account & Personal Details */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <User className="w-4 h-4 text-zinc-300" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-200">
                Account &amp; Personal Details
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Full Name <span className="text-red-400">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Aarav Sharma"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Email Address <span className="text-red-400">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-zinc-300 mb-1.5"
                >
                  Password <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters"
                    className={`${inputClass} pr-10`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-zinc-300 mb-1.5"
                >
                  Confirm Password <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    className={`${inputClass} pr-10`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="md:col-span-2">
                <label htmlFor="phone" className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Phone Number <span className="text-zinc-500 font-normal">(optional)</span>
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 9876543210"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-zinc-800 my-6" />

          {/* Section 2: Academic & Enrollment Details */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <GraduationCap className="w-4 h-4 text-zinc-300" />
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-200">
                Academic &amp; Enrollment Details
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="enrollmentNumber"
                  className="block text-sm font-medium text-zinc-300 mb-1.5"
                >
                  Enrollment / Roll Number <span className="text-red-400">*</span>
                </label>
                <input
                  id="enrollmentNumber"
                  name="enrollmentNumber"
                  type="text"
                  value={formData.enrollmentNumber}
                  onChange={handleChange}
                  placeholder="e.g., 22CSE045"
                  className={`${inputClass} font-mono`}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="institution"
                  className="block text-sm font-medium text-zinc-300 mb-1.5"
                >
                  Institution / College <span className="text-red-400">*</span>
                </label>
                <input
                  id="institution"
                  name="institution"
                  type="text"
                  value={formData.institution}
                  onChange={handleChange}
                  placeholder="e.g., National Institute of Engineering"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="department"
                  className="block text-sm font-medium text-zinc-300 mb-1.5"
                >
                  Department / Branch
                </label>
                <select
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="semester"
                  className="block text-sm font-medium text-zinc-300 mb-1.5"
                >
                  Current Semester
                </label>
                <select
                  id="semester"
                  name="semester"
                  value={formData.semester}
                  onChange={handleChange}
                  className={inputClass}
                >
                  {SEMESTERS.map((sem) => (
                    <option key={sem} value={sem}>
                      Semester {sem}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="learningGoal"
                  className="block text-sm font-medium text-zinc-300 mb-1.5"
                >
                  Target Learning Goal{' '}
                  <span className="text-zinc-500 font-normal">(optional)</span>
                </label>
                <input
                  id="learningGoal"
                  name="learningGoal"
                  type="text"
                  value={formData.learningGoal}
                  onChange={handleChange}
                  placeholder="e.g., Full-Stack Web Developer"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <UserPlus className="w-4 h-4" />
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-zinc-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-white hover:text-zinc-300 underline underline-offset-4 font-medium"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

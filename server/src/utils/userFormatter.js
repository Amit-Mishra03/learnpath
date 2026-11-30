/**
 * Format a User document into a safe API payload without passwordHash.
 */
function formatUser(user) {
  const enrollment = user.enrollment || {};
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    activePathId: user.activePathId ?? null,
    learningGoal: user.learningGoal || '',
    phone: user.phone || '',
    bio: user.bio || '',
    avatarUrl: user.avatarUrl || '',
    enrollment: {
      enrollmentNumber: enrollment.enrollmentNumber || '',
      institution: enrollment.institution || '',
      department: enrollment.department || '',
      semester: enrollment.semester ?? 1,
    },
    createdAt: user.createdAt,
  };
}

module.exports = { formatUser };

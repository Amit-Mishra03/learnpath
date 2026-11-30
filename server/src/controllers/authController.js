const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const LearningPath = require('../models/LearningPath');
const { formatUser } = require('../utils/userFormatter');

function signToken(user) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign(
    { userId: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/**
 * POST /api/auth/register
 * Public registration always creates a 'student' account.
 */
async function register(req, res, next) {
  try {
    const {
      name,
      email,
      password,
      learningGoal,
      phone,
      enrollmentNumber,
      institution,
      department,
      semester,
      activePathId,
      enrollment: nestedEnrollment,
    } = req.body;

    if (!name || !name.trim() || !email || !email.trim() || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const rawEnrollmentNumber =
      enrollmentNumber ?? nestedEnrollment?.enrollmentNumber ?? '';
    const trimmedEnrollmentNumber =
      typeof rawEnrollmentNumber === 'string' ? rawEnrollmentNumber.trim() : '';

    if (trimmedEnrollmentNumber) {
      const existingEnrollment = await User.findOne({
        'enrollment.enrollmentNumber': trimmedEnrollmentNumber,
      });
      if (existingEnrollment) {
        return res
          .status(409)
          .json({ message: 'An account with this enrollment number already exists.' });
      }
    }

    let validatedActivePathId = null;
    if (activePathId) {
      if (!mongoose.Types.ObjectId.isValid(activePathId)) {
        return res.status(400).json({ message: 'Invalid activePathId.' });
      }
      const pathExists = await LearningPath.exists({ _id: activePathId });
      if (!pathExists) {
        return res.status(404).json({ message: 'Selected learning path not found.' });
      }
      validatedActivePathId = activePathId;
    }

    const rawSemester = semester ?? nestedEnrollment?.semester;
    let parsedSemester = 1;
    if (rawSemester !== undefined && rawSemester !== null && rawSemester !== '') {
      parsedSemester = Number(rawSemester);
      if (!Number.isInteger(parsedSemester) || parsedSemester < 1 || parsedSemester > 8) {
        return res.status(400).json({ message: 'Semester must be a number between 1 and 8.' });
      }
    }

    const rawInstitution = institution ?? nestedEnrollment?.institution ?? '';
    const rawDepartment = department ?? nestedEnrollment?.department ?? '';

    const enrollmentPayload = {
      institution: typeof rawInstitution === 'string' ? rawInstitution.trim() : '',
      department: typeof rawDepartment === 'string' ? rawDepartment.trim() : '',
      semester: parsedSemester,
    };
    if (trimmedEnrollmentNumber) {
      enrollmentPayload.enrollmentNumber = trimmedEnrollmentNumber;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'student',
      activePathId: validatedActivePathId,
      learningGoal: typeof learningGoal === 'string' ? learningGoal.trim() : '',
      phone: typeof phone === 'string' ? phone.trim() : '',
      enrollment: enrollmentPayload,
    });

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/login
 * Authenticate an existing student or admin user.
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user);
    return res.status(200).json({
      token,
      user: formatUser(user),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/auth/me
 * Return the authenticated user's profile and active learning goal.
 */
async function getMe(req, res) {
  return res.status(200).json({
    user: formatUser(req.user),
  });
}

module.exports = { register, login, getMe };

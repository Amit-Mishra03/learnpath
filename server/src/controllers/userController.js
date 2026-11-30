const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const LearningPath = require('../models/LearningPath');
const { formatUser } = require('../utils/userFormatter');

/**
 * GET /api/users/me/settings
 * Return the logged-in user's full profile (excluding passwordHash), populating activePathId.
 */
async function getMySettings(req, res, next) {
  try {
    const user = await User.findById(req.user._id)
      .select('-passwordHash')
      .populate('activePathId', 'title category difficulty')
      .lean();

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const activePath =
      user.activePathId && typeof user.activePathId === 'object' && user.activePathId._id
        ? user.activePathId
        : null;

    return res.status(200).json({
      user: {
        ...formatUser({
          ...user,
          activePathId: activePath ? activePath._id : user.activePathId,
        }),
        activePath,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/users/me/personal
 * Strictly whitelist and update only name, phone, bio, and avatarUrl.
 */
async function updatePersonalDetails(req, res, next) {
  try {
    const { name, phone, bio, avatarUrl } = req.body;
    const updates = {};

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (!trimmedName) {
        return res.status(400).json({ message: 'Full name cannot be empty.' });
      }
      updates.name = trimmedName;
    }

    if (phone !== undefined) {
      updates.phone = String(phone).trim();
    }

    if (bio !== undefined) {
      const bioText = String(bio);
      if (bioText.length > 300) {
        return res.status(400).json({ message: 'Bio cannot exceed 300 characters.' });
      }
      updates.bio = bioText;
    }

    if (avatarUrl !== undefined) {
      updates.avatarUrl = String(avatarUrl).trim();
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .select('-passwordHash')
      .lean();

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.status(200).json({
      message: 'Personal details updated successfully.',
      user: formatUser(updatedUser),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/users/me/enrollment
 * Strictly whitelist enrollment details, learningGoal, and activePathId.
 * Never modifies existing UserProgress or QuizAttempt records.
 */
async function updateEnrollmentDetails(req, res, next) {
  try {
    const {
      enrollmentNumber,
      institution,
      department,
      semester,
      learningGoal,
      activePathId,
      enrollment: nestedEnrollment,
    } = req.body;

    const setUpdates = {};
    const unsetUpdates = {};

    const rawEnrollmentNumber =
      enrollmentNumber !== undefined
        ? enrollmentNumber
        : nestedEnrollment?.enrollmentNumber;

    if (rawEnrollmentNumber !== undefined) {
      const trimmedEnrollmentNumber = String(rawEnrollmentNumber).trim();
      if (trimmedEnrollmentNumber) {
        const duplicate = await User.findOne({
          'enrollment.enrollmentNumber': trimmedEnrollmentNumber,
          _id: { $ne: req.user._id },
        }).lean();
        if (duplicate) {
          return res
            .status(409)
            .json({ message: 'An account with this enrollment number already exists.' });
        }
        setUpdates['enrollment.enrollmentNumber'] = trimmedEnrollmentNumber;
      } else {
        unsetUpdates['enrollment.enrollmentNumber'] = 1;
      }
    }

    const rawInstitution =
      institution !== undefined ? institution : nestedEnrollment?.institution;
    if (rawInstitution !== undefined) {
      setUpdates['enrollment.institution'] = String(rawInstitution).trim();
    }

    const rawDepartment =
      department !== undefined ? department : nestedEnrollment?.department;
    if (rawDepartment !== undefined) {
      setUpdates['enrollment.department'] = String(rawDepartment).trim();
    }

    const rawSemester =
      semester !== undefined ? semester : nestedEnrollment?.semester;
    if (rawSemester !== undefined && rawSemester !== null && rawSemester !== '') {
      const parsedSemester = Number(rawSemester);
      if (!Number.isInteger(parsedSemester) || parsedSemester < 1 || parsedSemester > 8) {
        return res
          .status(400)
          .json({ message: 'Semester must be an integer between 1 and 8.' });
      }
      setUpdates['enrollment.semester'] = parsedSemester;
    }

    if (learningGoal !== undefined) {
      setUpdates.learningGoal = String(learningGoal).trim();
    }

    if (activePathId !== undefined) {
      if (activePathId === null || activePathId === '') {
        setUpdates.activePathId = null;
      } else {
        if (!mongoose.Types.ObjectId.isValid(activePathId)) {
          return res.status(400).json({ message: 'Invalid learning path ID.' });
        }
        const pathExists = await LearningPath.exists({ _id: activePathId });
        if (!pathExists) {
          return res.status(404).json({ message: 'Selected learning path not found.' });
        }
        setUpdates.activePathId = activePathId;
      }
    }

    const updateQuery = {};
    if (Object.keys(setUpdates).length > 0) updateQuery.$set = setUpdates;
    if (Object.keys(unsetUpdates).length > 0) updateQuery.$unset = unsetUpdates;

    const updatedUser =
      Object.keys(updateQuery).length > 0
        ? await User.findByIdAndUpdate(req.user._id, updateQuery, {
            new: true,
            runValidators: true,
          })
            .select('-passwordHash')
            .populate('activePathId', 'title category difficulty')
            .lean()
        : await User.findById(req.user._id)
            .select('-passwordHash')
            .populate('activePathId', 'title category difficulty')
            .lean();

    if (!updatedUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const activePath =
      updatedUser.activePathId &&
      typeof updatedUser.activePathId === 'object' &&
      updatedUser.activePathId._id
        ? updatedUser.activePathId
        : null;

    return res.status(200).json({
      message: 'Enrollment details updated successfully.',
      user: {
        ...formatUser({
          ...updatedUser,
          activePathId: activePath ? activePath._id : updatedUser.activePathId,
        }),
        activePath,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/users/me/password
 * Verify currentPassword with bcryptjs, then hash and store newPassword (min 8 chars).
 */
async function updatePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: 'Current password and new password are required.' });
    }

    if (String(newPassword).length < 8) {
      return res
        .status(400)
        .json({ message: 'New password must be at least 8 characters long.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.status(200).json({ message: 'Password updated successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getMySettings,
  updatePersonalDetails,
  updateEnrollmentDetails,
  updatePassword,
};

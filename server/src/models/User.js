const mongoose = require('mongoose');

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    activePathId: {
      type: Schema.Types.ObjectId,
      ref: 'LearningPath',
      default: null,
    },
    learningGoal: {
      type: String,
      default: '',
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      maxlength: [300, 'Bio cannot exceed 300 characters'],
      default: '',
    },
    avatarUrl: {
      type: String,
      trim: true,
      default: '',
    },
    enrollment: {
      enrollmentNumber: {
        type: String,
        trim: true,
        unique: true,
        sparse: true,
      },
      institution: {
        type: String,
        trim: true,
        default: '',
      },
      department: {
        type: String,
        trim: true,
        default: '',
      },
      semester: {
        type: Number,
        min: 1,
        max: 8,
        default: 1,
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);

const mongoose = require('mongoose');

const { Schema } = mongoose;

const userProgressSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    pathId: {
      type: Schema.Types.ObjectId,
      ref: 'LearningPath',
      required: true,
    },
    topicId: {
      type: Schema.Types.ObjectId,
      ref: 'Topic',
      required: true,
    },
    status: {
      type: String,
      enum: ['not_started', 'in_progress', 'completed'],
      default: 'not_started',
    },
    bestScore: {
      type: Number,
      default: null,
    },
    needsRevision: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

userProgressSchema.index({ userId: 1, topicId: 1 }, { unique: true });
userProgressSchema.index({ userId: 1, pathId: 1 });

module.exports = mongoose.model('UserProgress', userProgressSchema);

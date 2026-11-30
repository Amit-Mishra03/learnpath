const mongoose = require('mongoose');

const { Schema } = mongoose;

const quizAttemptSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    topicId: {
      type: Schema.Types.ObjectId,
      ref: 'Topic',
      required: true,
    },
    quizId: {
      type: Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    answers: [{ type: Number, required: true }],
    scorePercent: { type: Number, required: true, min: 0, max: 100 },
    passed: { type: Boolean, required: true },
    attemptedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

quizAttemptSchema.index({ userId: 1, attemptedAt: -1 });
quizAttemptSchema.index({ userId: 1, topicId: 1 });

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);

const mongoose = require('mongoose');

const { Schema } = mongoose;

const questionSchema = new Schema(
  {
    questionText: { type: String, required: true, trim: true },
    options: {
      type: [{ type: String, required: true, trim: true }],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 2,
        message: 'Each question must have at least 2 options.',
      },
    },
    correctOptionIndex: { type: Number, required: true, min: 0 },
    explanation: { type: String, default: '', trim: true },
  },
  { _id: true }
);

const quizSchema = new Schema(
  {
    topicId: {
      type: Schema.Types.ObjectId,
      ref: 'Topic',
      required: true,
      unique: true,
    },
    title: { type: String, required: true, trim: true },
    questions: {
      type: [questionSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1,
        message: 'Quiz must contain at least 1 question.',
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Quiz', quizSchema);

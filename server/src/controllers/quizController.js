const mongoose = require('mongoose');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const Topic = require('../models/Topic');
const UserProgress = require('../models/UserProgress');
const { buildProgressMap, evaluateTopicEligibility } = require('../utils/progressHelpers');
const { gradeQuizSubmission } = require('../utils/quizScoring');

/**
 * GET /api/quizzes/topic/:topicId
 * Fetch quiz questions for a topic without exposing correctOptionIndex or explanations.
 */
async function getTopicQuiz(req, res, next) {
  try {
    const { topicId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(topicId)) {
      return res.status(400).json({ message: 'Invalid topic ID.' });
    }

    const [topic, quiz] = await Promise.all([
      Topic.findById(topicId).populate('prerequisites', 'title').lean(),
      Quiz.findOne({ topicId }).lean(),
    ]);

    if (!topic) {
      return res.status(404).json({ message: 'Topic not found.' });
    }

    if (!quiz) {
      return res.status(404).json({ message: 'No quiz available for this topic.' });
    }

    const prereqIds = (topic.prerequisites || []).map((p) => p._id || p);
    const progressDocs = await UserProgress.find({
      userId: req.user._id,
      topicId: { $in: [topic._id, ...prereqIds] },
    }).lean();

    const progressMap = buildProgressMap(progressDocs);
    const eligibility = evaluateTopicEligibility(topic, progressMap);

    const sanitizedQuestions = quiz.questions.map((q) => ({
      _id: q._id,
      questionText: q.questionText,
      options: q.options,
    }));

    return res.status(200).json({
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        topicId: topic._id,
        topicTitle: topic.title,
        pathId: topic.pathId,
        passingScore: topic.passingScore,
        isUnlocked: eligibility.isUnlocked,
        missingPrerequisites: eligibility.missingPrerequisites,
        questions: sanitizedQuestions,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/quizzes/topic/:topicId/attempt
 * Grade answers, record QuizAttempt, and update UserProgress bestScore & needsRevision.
 */
async function submitQuizAttempt(req, res, next) {
  try {
    const { topicId } = req.params;
    const { answers } = req.body;

    if (!mongoose.Types.ObjectId.isValid(topicId)) {
      return res.status(400).json({ message: 'Invalid topic ID.' });
    }

    const [topic, quiz] = await Promise.all([
      Topic.findById(topicId).populate('prerequisites', 'title').lean(),
      Quiz.findOne({ topicId }).lean(),
    ]);

    if (!topic) {
      return res.status(404).json({ message: 'Topic not found.' });
    }

    if (!quiz) {
      return res.status(404).json({ message: 'No quiz available for this topic.' });
    }

    const prereqIds = (topic.prerequisites || []).map((p) => p._id || p);
    if (prereqIds.length > 0) {
      const prereqDocs = await UserProgress.find({
        userId: req.user._id,
        topicId: { $in: prereqIds },
      }).lean();

      const prereqMap = buildProgressMap(prereqDocs);
      const { isUnlocked, missingPrerequisites } = evaluateTopicEligibility(
        topic,
        prereqMap
      );

      if (!isUnlocked) {
        return res.status(400).json({
          message: `Complete all prerequisites before attempting this quiz. Missing: ${missingPrerequisites
            .map((m) => m.title)
            .join(', ')}.`,
          missingPrerequisites,
        });
      }
    }

    const grading = gradeQuizSubmission(quiz.questions, answers, topic.passingScore);

    const attempt = await QuizAttempt.create({
      userId: req.user._id,
      topicId: topic._id,
      quizId: quiz._id,
      answers,
      scorePercent: grading.scorePercent,
      passed: grading.passed,
      attemptedAt: new Date(),
    });

    const existingProgress = await UserProgress.findOne({
      userId: req.user._id,
      topicId: topic._id,
    }).lean();

    const bestScore =
      existingProgress?.bestScore != null
        ? Math.max(existingProgress.bestScore, grading.scorePercent)
        : grading.scorePercent;

    const nextStatus =
      existingProgress?.status === 'completed'
        ? 'completed'
        : grading.passed
          ? 'completed'
          : 'in_progress';

    const completedAt =
      nextStatus === 'completed'
        ? existingProgress?.completedAt || new Date()
        : null;

    const updatedProgress = await UserProgress.findOneAndUpdate(
      { userId: req.user._id, topicId: topic._id },
      {
        $set: {
          pathId: topic.pathId,
          status: nextStatus,
          bestScore,
          needsRevision: !grading.passed,
          completedAt,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();

    return res.status(201).json({
      attempt,
      results: {
        ...grading,
        bestScore: updatedProgress.bestScore,
        needsRevision: updatedProgress.needsRevision,
        topicStatus: updatedProgress.status,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/quizzes/attempts/me
 * Return the authenticated student's quiz attempt history.
 */
async function getMyQuizAttempts(req, res, next) {
  try {
    const attempts = await QuizAttempt.find({ userId: req.user._id })
      .sort({ attemptedAt: -1 })
      .limit(30)
      .populate('topicId', 'title pathId passingScore')
      .populate('quizId', 'title')
      .lean();

    return res.status(200).json({ attempts });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getTopicQuiz,
  submitQuizAttempt,
  getMyQuizAttempts,
};

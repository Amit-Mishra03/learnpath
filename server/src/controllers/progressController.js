const mongoose = require('mongoose');
const LearningPath = require('../models/LearningPath');
const Stage = require('../models/Stage');
const Topic = require('../models/Topic');
const UserProgress = require('../models/UserProgress');
const QuizAttempt = require('../models/QuizAttempt');
const { buildProgressMap, evaluateTopicEligibility } = require('../utils/progressHelpers');

const ALLOWED_STATUSES = ['not_started', 'in_progress', 'completed'];

/**
 * POST /api/progress/select-path
 * Enroll or switch the student's active learning path.
 */
async function selectPath(req, res, next) {
  try {
    const { pathId, learningGoal } = req.body;

    if (!pathId || !mongoose.Types.ObjectId.isValid(pathId)) {
      return res.status(400).json({ message: 'A valid pathId is required.' });
    }

    const pathDoc = await LearningPath.findById(pathId).lean();
    if (!pathDoc || !pathDoc.isPublished) {
      return res.status(404).json({ message: 'Learning path not found.' });
    }

    req.user.activePathId = pathDoc._id;
    if (typeof learningGoal === 'string' && learningGoal.trim()) {
      req.user.learningGoal = learningGoal.trim();
    }
    await req.user.save();

    return res.status(200).json({
      message: `Active learning path set to "${pathDoc.title}".`,
      activePath: pathDoc,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        activePathId: req.user.activePathId,
        learningGoal: req.user.learningGoal,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/progress/topic/:topicId
 * Update a topic's progress status after enforcing prerequisite completion.
 */
async function updateTopicProgress(req, res, next) {
  try {
    const { topicId } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(topicId)) {
      return res.status(400).json({ message: 'Invalid topic ID.' });
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}.`,
      });
    }

    const topic = await Topic.findById(topicId)
      .populate('prerequisites', 'title stageId order')
      .lean();

    if (!topic) {
      return res.status(404).json({ message: 'Topic not found.' });
    }

    if (status === 'in_progress' || status === 'completed') {
      const prereqIds = (topic.prerequisites || []).map((p) => p._id || p);
      if (prereqIds.length > 0) {
        const prereqProgressDocs = await UserProgress.find({
          userId: req.user._id,
          topicId: { $in: prereqIds },
        }).lean();

        const progressMap = buildProgressMap(prereqProgressDocs);
        const { isUnlocked, missingPrerequisites } = evaluateTopicEligibility(
          topic,
          progressMap
        );

        if (!isUnlocked) {
          const names = missingPrerequisites.map((m) => m.title).join(', ');
          return res.status(400).json({
            message: `Complete all prerequisites before starting or completing this topic. Missing: ${names}.`,
            missingPrerequisites,
          });
        }
      }
    }

    const updatePayload = {
      pathId: topic.pathId,
      status,
      completedAt: status === 'completed' ? new Date() : null,
    };

    const progress = await UserProgress.findOneAndUpdate(
      { userId: req.user._id, topicId: topic._id },
      { $set: updatePayload },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    ).lean();

    return res.status(200).json({
      message: `Topic marked as ${status.replace('_', ' ')}.`,
      progress,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/dashboard
 * Return active path overview, completion percentages, completed/pending topics, and history.
 */
async function getDashboard(req, res, next) {
  try {
    const activePathId = req.user.activePathId;

    if (!activePathId) {
      return res.status(200).json({
        activePath: null,
        stats: {
          totalTopics: 0,
          completedCount: 0,
          inProgressCount: 0,
          pendingCount: 0,
          completionPercent: 0,
          weakAreaCount: 0,
        },
        completedTopics: [],
        pendingTopics: [],
        weakAreas: [],
        recentHistory: [],
      });
    }

    const activePath = await LearningPath.findById(activePathId).lean();
    if (!activePath) {
      return res.status(200).json({
        activePath: null,
        stats: {
          totalTopics: 0,
          completedCount: 0,
          inProgressCount: 0,
          pendingCount: 0,
          completionPercent: 0,
          weakAreaCount: 0,
        },
        completedTopics: [],
        pendingTopics: [],
        weakAreas: [],
        recentHistory: [],
      });
    }

    const [stages, topics, progressDocs, recentProgressDocs, quizAttempts, avgScoreAgg] =
      await Promise.all([
        Stage.find({ pathId: activePath._id }).sort({ order: 1 }).lean(),
        Topic.find({ pathId: activePath._id })
          .sort({ order: 1 })
          .populate('prerequisites', 'title stageId order')
          .lean(),
        UserProgress.find({ userId: req.user._id, pathId: activePath._id }).lean(),
        UserProgress.find({ userId: req.user._id, pathId: activePath._id })
          .sort({ updatedAt: -1 })
          .limit(8)
          .populate('topicId', 'title order stageId')
          .lean(),
        QuizAttempt.find({ userId: req.user._id })
          .sort({ attemptedAt: -1 })
          .limit(10)
          .populate('topicId', 'title passingScore')
          .populate('quizId', 'title')
          .lean(),
        QuizAttempt.aggregate([
          { $match: { userId: req.user._id } },
          { $group: { _id: null, avgScore: { $avg: '$scorePercent' } } },
        ]),
      ]);

    const stageMap = new Map(stages.map((s) => [s._id.toString(), s]));
    const progressMap = buildProgressMap(progressDocs);

    const orderedTopics = [...topics].sort((a, b) => {
      const stageA = stageMap.get(a.stageId.toString())?.order ?? 0;
      const stageB = stageMap.get(b.stageId.toString())?.order ?? 0;
      if (stageA !== stageB) return stageA - stageB;
      return a.order - b.order;
    });

    const completedTopics = [];
    const pendingTopics = [];
    const weakAreas = [];
    let inProgressCount = 0;

    for (const topic of orderedTopics) {
      const stage = stageMap.get(topic.stageId.toString());
      const eligibility = evaluateTopicEligibility(topic, progressMap);

      const topicSummary = {
        _id: topic._id,
        title: topic.title,
        order: topic.order,
        stageOrder: stage?.order ?? null,
        stageTitle: stage?.title || '',
        passingScore: topic.passingScore,
        status: eligibility.userStatus,
        bestScore: eligibility.bestScore,
        needsRevision: eligibility.needsRevision,
        completedAt: eligibility.completedAt,
        isUnlocked: eligibility.isUnlocked,
        missingPrerequisites: eligibility.missingPrerequisites,
      };

      if (eligibility.needsRevision) {
        weakAreas.push(topicSummary);
      }

      if (eligibility.userStatus === 'completed') {
        completedTopics.push(topicSummary);
      } else {
        if (eligibility.userStatus === 'in_progress') {
          inProgressCount += 1;
        }
        pendingTopics.push(topicSummary);
      }
    }

    const totalTopics = orderedTopics.length;
    const completedCount = completedTopics.length;
    const pendingCount = pendingTopics.length;
    const completionPercent =
      totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

    const recentHistory = recentProgressDocs
      .filter((doc) => doc.topicId)
      .map((doc) => {
        const stage = stageMap.get(doc.topicId.stageId?.toString());
        return {
          _id: doc._id,
          topicId: doc.topicId._id,
          topicTitle: doc.topicId.title,
          stageTitle: stage?.title || '',
          status: doc.status,
          bestScore: doc.bestScore,
          needsRevision: doc.needsRevision,
          completedAt: doc.completedAt,
          updatedAt: doc.updatedAt,
        };
      });

    const averageQuizScore =
      avgScoreAgg.length > 0 && avgScoreAgg[0].avgScore != null
        ? Math.round(avgScoreAgg[0].avgScore)
        : null;

    return res.status(200).json({
      activePath,
      stats: {
        totalTopics,
        completedCount,
        inProgressCount,
        pendingCount,
        completionPercent,
        weakAreaCount: weakAreas.length,
        averageQuizScore,
      },
      completedTopics,
      pendingTopics,
      weakAreas,
      recentHistory,
      recentAttempts: quizAttempts,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  selectPath,
  updateTopicProgress,
  getDashboard,
};

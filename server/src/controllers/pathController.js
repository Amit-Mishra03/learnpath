const mongoose = require('mongoose');
const LearningPath = require('../models/LearningPath');
const Stage = require('../models/Stage');
const Topic = require('../models/Topic');
const Resource = require('../models/Resource');
const Quiz = require('../models/Quiz');
const UserProgress = require('../models/UserProgress');
const { buildProgressMap, evaluateTopicEligibility } = require('../utils/progressHelpers');

/**
 * GET /api/paths
 * List all published learning paths with stage and topic counts.
 */
async function listPaths(req, res, next) {
  try {
    const paths = await LearningPath.find({ isPublished: true })
      .sort({ createdAt: 1 })
      .lean();

    const pathIds = paths.map((p) => p._id);

    const [stageCounts, topicCounts] = await Promise.all([
      Stage.aggregate([
        { $match: { pathId: { $in: pathIds } } },
        { $group: { _id: '$pathId', count: { $sum: 1 } } },
      ]),
      Topic.aggregate([
        { $match: { pathId: { $in: pathIds } } },
        { $group: { _id: '$pathId', count: { $sum: 1 } } },
      ]),
    ]);

    const stageMap = new Map(stageCounts.map((s) => [s._id.toString(), s.count]));
    const topicMap = new Map(topicCounts.map((t) => [t._id.toString(), t.count]));

    const activePathId = req.user?.activePathId?.toString() || null;

    const enrichedPaths = paths.map((p) => ({
      ...p,
      stageCount: stageMap.get(p._id.toString()) || 0,
      topicCount: topicMap.get(p._id.toString()) || 0,
      isActive: activePathId === p._id.toString(),
    }));

    return res.status(200).json({ paths: enrichedPaths });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/paths/:pathId
 * Return full hierarchy: path -> ordered stages -> ordered topics -> resources + user status & eligibility.
 */
async function getPathById(req, res, next) {
  try {
    const { pathId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(pathId)) {
      return res.status(400).json({ message: 'Invalid learning path ID.' });
    }

    const pathDoc = await LearningPath.findById(pathId).lean();
    if (!pathDoc || (!pathDoc.isPublished && req.user?.role !== 'admin')) {
      return res.status(404).json({ message: 'Learning path not found.' });
    }

    const [stages, topics, progressDocs] = await Promise.all([
      Stage.find({ pathId }).sort({ order: 1 }).lean(),
      Topic.find({ pathId })
        .sort({ order: 1 })
        .populate('prerequisites', 'title stageId order')
        .lean(),
      req.user
        ? UserProgress.find({ userId: req.user._id, pathId }).lean()
        : Promise.resolve([]),
    ]);

    const topicIds = topics.map((t) => t._id);
    const resources = await Resource.find({ topicId: { $in: topicIds } })
      .sort({ createdAt: 1 })
      .lean();

    const resourcesByTopic = new Map();
    for (const resource of resources) {
      const key = resource.topicId.toString();
      if (!resourcesByTopic.has(key)) {
        resourcesByTopic.set(key, []);
      }
      resourcesByTopic.get(key).push(resource);
    }

    const progressMap = buildProgressMap(progressDocs);
    const topicsByStage = new Map();
    let completedCount = 0;

    for (const topic of topics) {
      const stageKey = topic.stageId.toString();
      if (!topicsByStage.has(stageKey)) {
        topicsByStage.set(stageKey, []);
      }

      const eligibility = evaluateTopicEligibility(topic, progressMap);
      if (eligibility.userStatus === 'completed') {
        completedCount += 1;
      }

      topicsByStage.get(stageKey).push({
        ...topic,
        ...eligibility,
        resources: resourcesByTopic.get(topic._id.toString()) || [],
      });
    }

    const structuredStages = stages.map((stage) => ({
      ...stage,
      topics: topicsByStage.get(stage._id.toString()) || [],
    }));

    const totalTopics = topics.length;
    const completionPercent =
      totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0;

    return res.status(200).json({
      path: {
        ...pathDoc,
        isActive: req.user?.activePathId?.toString() === pathDoc._id.toString(),
        totalTopics,
        completedCount,
        completionPercent,
        stages: structuredStages,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/topics/:topicId
 * Return single topic workspace details, prerequisites with completion status, and resources.
 */
async function getTopicById(req, res, next) {
  try {
    const { topicId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(topicId)) {
      return res.status(400).json({ message: 'Invalid topic ID.' });
    }

    const topic = await Topic.findById(topicId)
      .populate('prerequisites', 'title stageId order')
      .populate('stageId', 'title order')
      .populate('pathId', 'title category difficulty isPublished')
      .lean();

    if (!topic) {
      return res.status(404).json({ message: 'Topic not found.' });
    }

    if (!topic.pathId?.isPublished && req.user?.role !== 'admin') {
      return res.status(404).json({ message: 'Topic not found.' });
    }

    const prereqIds = (topic.prerequisites || []).map((p) => p._id);
    const [resources, quiz, progressDocs] = await Promise.all([
      Resource.find({ topicId }).sort({ createdAt: 1 }).lean(),
      Quiz.findOne({ topicId }).select('_id title questions').lean(),
      req.user
        ? UserProgress.find({
            userId: req.user._id,
            topicId: { $in: [topic._id, ...prereqIds] },
          }).lean()
        : Promise.resolve([]),
    ]);

    const progressMap = buildProgressMap(progressDocs);
    const eligibility = evaluateTopicEligibility(topic, progressMap);

    return res.status(200).json({
      topic: {
        ...topic,
        ...eligibility,
        hasQuiz: Boolean(quiz),
        quizTitle: quiz?.title || null,
        questionCount: quiz?.questions?.length || 0,
        resources,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { listPaths, getPathById, getTopicById };

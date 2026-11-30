const LearningPath = require('../models/LearningPath');
const Stage = require('../models/Stage');
const Topic = require('../models/Topic');
const User = require('../models/User');
const UserProgress = require('../models/UserProgress');
const QuizAttempt = require('../models/QuizAttempt');
const { buildProgressMap } = require('../utils/progressHelpers');

/**
 * Pure deterministic rule evaluator for next-step recommendations.
 * Priority order:
 *  1. Weak Area Revision (needsRevision === true)
 *  2. Continue In-Progress (status === 'in_progress')
 *  3. Next Eligible Topic (status === 'not_started' and all prerequisites completed)
 *  4. Path Complete (all topics completed and passed)
 */
function evaluateRecommendationRules({
  activePath,
  orderedTopics,
  progressByTopicId,
  latestAttemptByTopicId = new Map(),
}) {
  if (!activePath) {
    return {
      type: 'select_path',
      badge: 'Select Path',
      ruleTriggered: 'NO_ACTIVE_PATH',
      path: null,
      topic: null,
      reason:
        'Select a learning path from the catalog to receive personalized, rule-based study recommendations.',
      ctaLabel: 'Browse Learning Paths',
      ctaPath: '/paths',
    };
  }

  const pathSummary = { _id: activePath._id, title: activePath.title };

  if (!orderedTopics || orderedTopics.length === 0) {
    return {
      type: 'select_path',
      badge: 'Empty Path',
      ruleTriggered: 'NO_TOPICS_IN_PATH',
      path: pathSummary,
      topic: null,
      reason:
        'This learning path does not have any topics yet. Browse another learning path to continue.',
      ctaLabel: 'Browse Learning Paths',
      ctaPath: '/paths',
    };
  }

  // Rule 1: Weak-Area Revision
  for (const topic of orderedTopics) {
    const progress = progressByTopicId.get(topic._id.toString());
    if (progress?.needsRevision) {
      const latestAttempt = latestAttemptByTopicId.get(topic._id.toString());
      const score = latestAttempt?.scorePercent ?? progress.bestScore ?? 0;
      const passingScore = topic.passingScore ?? 60;

      return {
        type: 'weak_area_revision',
        badge: 'Revision Needed',
        ruleTriggered: 'RULE_1_WEAK_AREA_REVISION',
        path: pathSummary,
        topic: {
          _id: topic._id,
          title: topic.title,
          stageTitle: topic.stageTitle || '',
          passingScore,
          scorePercent: score,
        },
        reason: `You scored ${score}% on this topic (passing is ${passingScore}%). Review the resources and retake the quiz.`,
        ctaLabel: 'Review & Retake Quiz',
        ctaPath: `/topics/${topic._id}`,
      };
    }
  }

  // Rule 2: Continue In-Progress
  for (const topic of orderedTopics) {
    const progress = progressByTopicId.get(topic._id.toString());
    if (progress?.status === 'in_progress') {
      return {
        type: 'continue_in_progress',
        badge: 'Next Step',
        ruleTriggered: 'RULE_2_CONTINUE_IN_PROGRESS',
        path: pathSummary,
        topic: {
          _id: topic._id,
          title: topic.title,
          stageTitle: topic.stageTitle || '',
          passingScore: topic.passingScore ?? 60,
        },
        reason: `You are currently working on "${topic.title}". Finish reviewing its resources and complete the topic to continue.`,
        ctaLabel: 'Continue Topic',
        ctaPath: `/topics/${topic._id}`,
      };
    }
  }

  // Rule 3: Next Eligible Topic
  for (const topic of orderedTopics) {
    const progress = progressByTopicId.get(topic._id.toString());
    const status = progress?.status || 'not_started';
    if (status !== 'not_started') {
      continue;
    }

    const prereqs = topic.prerequisites || [];
    const allPrereqsCompleted = prereqs.every((prereq) => {
      const prereqId = (prereq._id || prereq).toString();
      return progressByTopicId.get(prereqId)?.status === 'completed';
    });

    if (allPrereqsCompleted) {
      return {
        type: 'next_eligible_topic',
        badge: 'Next Step',
        ruleTriggered: 'RULE_3_NEXT_ELIGIBLE_TOPIC',
        path: pathSummary,
        topic: {
          _id: topic._id,
          title: topic.title,
          stageTitle: topic.stageTitle || '',
          passingScore: topic.passingScore ?? 60,
        },
        reason: 'All prerequisites are complete. This is the next topic in your path.',
        ctaLabel: 'Start Topic',
        ctaPath: `/topics/${topic._id}`,
      };
    }
  }

  // Rule 4: Path Complete (all topics completed and no weak areas)
  const allCompleted = orderedTopics.every((topic) => {
    const progress = progressByTopicId.get(topic._id.toString());
    return progress?.status === 'completed' && !progress?.needsRevision;
  });

  if (allCompleted) {
    return {
      type: 'path_complete',
      badge: 'Path Complete',
      ruleTriggered: 'RULE_4_PATH_COMPLETE',
      path: pathSummary,
      topic: null,
      reason: `Congratulations! You have completed every topic and passed all assessments in "${activePath.title}". Choose a new learning path to keep advancing.`,
      ctaLabel: 'Choose a New Path',
      ctaPath: '/paths',
    };
  }

  return {
    type: 'next_eligible_topic',
    badge: 'Next Step',
    ruleTriggered: 'FALLBACK_CHECK_PATH',
    path: pathSummary,
    topic: null,
    reason: 'Review your learning path roadmap to inspect prerequisite requirements.',
    ctaLabel: 'View Path Roadmap',
    ctaPath: `/paths/${activePath._id}`,
  };
}

/**
 * Load user state from MongoDB and run the deterministic recommendation engine.
 */
async function getNextRecommendation(userId) {
  const user = await User.findById(userId).select('activePathId').lean();
  if (!user || !user.activePathId) {
    return evaluateRecommendationRules({
      activePath: null,
      orderedTopics: [],
      progressByTopicId: new Map(),
    });
  }

  const activePath = await LearningPath.findById(user.activePathId).lean();
  if (!activePath) {
    return evaluateRecommendationRules({
      activePath: null,
      orderedTopics: [],
      progressByTopicId: new Map(),
    });
  }

  const [stages, topics, progressDocs, recentAttempts] = await Promise.all([
    Stage.find({ pathId: activePath._id }).sort({ order: 1 }).lean(),
    Topic.find({ pathId: activePath._id }).sort({ order: 1 }).lean(),
    UserProgress.find({ userId, pathId: activePath._id }).lean(),
    QuizAttempt.find({ userId }).sort({ attemptedAt: -1 }).lean(),
  ]);

  const stageMap = new Map(stages.map((s) => [s._id.toString(), s]));
  const orderedTopics = [...topics]
    .map((topic) => ({
      ...topic,
      stageOrder: stageMap.get(topic.stageId.toString())?.order ?? 0,
      stageTitle: stageMap.get(topic.stageId.toString())?.title || '',
    }))
    .sort((a, b) => {
      if (a.stageOrder !== b.stageOrder) return a.stageOrder - b.stageOrder;
      return a.order - b.order;
    });

  const progressByTopicId = buildProgressMap(progressDocs);
  const latestAttemptByTopicId = new Map();
  for (const attempt of recentAttempts) {
    const key = attempt.topicId.toString();
    if (!latestAttemptByTopicId.has(key)) {
      latestAttemptByTopicId.set(key, attempt);
    }
  }

  return evaluateRecommendationRules({
    activePath,
    orderedTopics,
    progressByTopicId,
    latestAttemptByTopicId,
  });
}

module.exports = {
  evaluateRecommendationRules,
  getNextRecommendation,
};

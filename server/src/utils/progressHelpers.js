/**
 * Build a Map keyed by stringified topicId from UserProgress documents.
 */
function buildProgressMap(progressDocs) {
  const map = new Map();
  for (const doc of progressDocs) {
    map.set(doc.topicId.toString(), doc);
  }
  return map;
}

/**
 * Evaluate prerequisite completion and user status for a topic.
 * `topic.prerequisites` may contain populated topic objects or raw ObjectIds.
 */
function evaluateTopicEligibility(topic, progressByTopicId) {
  const prereqs = topic.prerequisites || [];
  const missingPrerequisites = [];
  const enrichedPrerequisites = [];

  for (const prereq of prereqs) {
    const prereqId = (prereq._id || prereq).toString();
    const prereqProgress = progressByTopicId.get(prereqId);
    const isCompleted = prereqProgress?.status === 'completed';

    const prereqSummary = {
      _id: prereq._id || prereq,
      title: prereq.title || 'Prerequisite Topic',
      stageId: prereq.stageId || null,
      order: prereq.order ?? null,
      status: prereqProgress?.status || 'not_started',
      isCompleted,
    };

    enrichedPrerequisites.push(prereqSummary);
    if (!isCompleted) {
      missingPrerequisites.push({
        _id: prereqSummary._id,
        title: prereqSummary.title,
      });
    }
  }

  const userProgress = progressByTopicId.get(topic._id.toString());

  return {
    userStatus: userProgress?.status || 'not_started',
    bestScore: userProgress?.bestScore ?? null,
    needsRevision: Boolean(userProgress?.needsRevision),
    completedAt: userProgress?.completedAt || null,
    isUnlocked: missingPrerequisites.length === 0,
    missingPrerequisites,
    prerequisites: enrichedPrerequisites,
  };
}

module.exports = {
  buildProgressMap,
  evaluateTopicEligibility,
};

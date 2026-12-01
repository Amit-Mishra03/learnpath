const mongoose = require('mongoose');
const User = require('../models/User');
const LearningPath = require('../models/LearningPath');
const Stage = require('../models/Stage');
const Topic = require('../models/Topic');
const Resource = require('../models/Resource');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const UserProgress = require('../models/UserProgress');

function assertValidObjectId(id, label = 'ID') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const err = new Error(`Invalid ${label}.`);
    err.statusCode = 400;
    throw err;
  }
}

async function deleteTopicsCascade(topicIds) {
  if (!topicIds || topicIds.length === 0) return;
  await Promise.all([
    Topic.updateMany(
      { prerequisites: { $in: topicIds } },
      { $pull: { prerequisites: { $in: topicIds } } }
    ),
    Resource.deleteMany({ topicId: { $in: topicIds } }),
    Quiz.deleteMany({ topicId: { $in: topicIds } }),
    QuizAttempt.deleteMany({ topicId: { $in: topicIds } }),
    UserProgress.deleteMany({ topicId: { $in: topicIds } }),
    Topic.deleteMany({ _id: { $in: topicIds } }),
  ]);
}

function validateQuizQuestions(questions) {
  if (!Array.isArray(questions) || questions.length === 0) {
    const err = new Error('Quiz must contain at least 1 question.');
    err.statusCode = 400;
    throw err;
  }

  return questions.map((q, idx) => {
    const questionText = typeof q.questionText === 'string' ? q.questionText.trim() : '';
    const options = Array.isArray(q.options)
      ? q.options.map((o) => String(o).trim()).filter(Boolean)
      : [];
    const correctOptionIndex = Number(q.correctOptionIndex);

    if (!questionText) {
      const err = new Error(`Question ${idx + 1} text is required.`);
      err.statusCode = 400;
      throw err;
    }
    if (options.length < 2) {
      const err = new Error(`Question ${idx + 1} must have at least 2 non-empty options.`);
      err.statusCode = 400;
      throw err;
    }
    if (
      !Number.isInteger(correctOptionIndex) ||
      correctOptionIndex < 0 ||
      correctOptionIndex >= options.length
    ) {
      const err = new Error(
        `Question ${idx + 1} correctOptionIndex must be between 0 and ${options.length - 1}.`
      );
      err.statusCode = 400;
      throw err;
    }

    return {
      questionText,
      options,
      correctOptionIndex,
      explanation: typeof q.explanation === 'string' ? q.explanation.trim() : '',
    };
  });
}

// ============================================================================
// Platform Statistics
// ============================================================================

async function getAdminStats(req, res, next) {
  try {
    const [
      totalStudents,
      totalPaths,
      totalStages,
      totalTopics,
      totalResources,
      totalQuizzes,
      totalQuizAttempts,
      totalCompletions,
      avgAgg,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      LearningPath.countDocuments(),
      Stage.countDocuments(),
      Topic.countDocuments(),
      Resource.countDocuments(),
      Quiz.countDocuments(),
      QuizAttempt.countDocuments(),
      UserProgress.countDocuments({ status: 'completed' }),
      QuizAttempt.aggregate([
        { $group: { _id: null, avgScore: { $avg: '$scorePercent' } } },
      ]),
    ]);

    const averageQuizScore =
      avgAgg.length > 0 && avgAgg[0].avgScore != null
        ? Math.round(avgAgg[0].avgScore)
        : 0;

    return res.status(200).json({
      stats: {
        totalStudents,
        totalPaths,
        totalStages,
        totalTopics,
        totalResources,
        totalQuizzes,
        totalQuizAttempts,
        totalCompletions,
        averageQuizScore,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function listAdminStudents(req, res, next) {
  try {
    const [students, progressCounts] = await Promise.all([
      User.find({ role: 'student' })
        .select('-passwordHash')
        .populate('activePathId', 'title')
        .sort({ createdAt: -1 })
        .lean(),
      UserProgress.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: '$userId', completedTopicsCount: { $sum: 1 } } },
      ]),
    ]);

    const completedMap = new Map(
      progressCounts.map((row) => [String(row._id), row.completedTopicsCount])
    );

    const enriched = students.map((student) => ({
      ...student,
      completedTopicsCount: completedMap.get(String(student._id)) || 0,
    }));

    return res.json({ students: enriched });
  } catch (err) {
    next(err);
  }
}

// ============================================================================
// Learning Paths CRUD
// ============================================================================

async function listAdminPaths(req, res, next) {
  try {
    const paths = await LearningPath.find().sort({ createdAt: -1 }).lean();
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

    return res.status(200).json({
      paths: paths.map((p) => ({
        ...p,
        stageCount: stageMap.get(p._id.toString()) || 0,
        topicCount: topicMap.get(p._id.toString()) || 0,
      })),
    });
  } catch (err) {
    next(err);
  }
}

async function createPath(req, res, next) {
  try {
    const { title, description, category, difficulty, isPublished } = req.body;
    if (!title?.trim() || !description?.trim() || !category?.trim()) {
      return res
        .status(400)
        .json({ message: 'Title, description, and category are required.' });
    }

    const pathDoc = await LearningPath.create({
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      difficulty: difficulty || 'Beginner',
      isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
    });

    return res.status(201).json({ path: pathDoc });
  } catch (err) {
    next(err);
  }
}

async function updatePath(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'path ID');

    const { title, description, category, difficulty, isPublished } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = String(title).trim();
    if (description !== undefined) updates.description = String(description).trim();
    if (category !== undefined) updates.category = String(category).trim();
    if (difficulty !== undefined) updates.difficulty = difficulty;
    if (isPublished !== undefined) updates.isPublished = Boolean(isPublished);

    const pathDoc = await LearningPath.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    if (!pathDoc) {
      return res.status(404).json({ message: 'Learning path not found.' });
    }

    return res.status(200).json({ path: pathDoc });
  } catch (err) {
    next(err);
  }
}

async function deletePath(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'path ID');

    const pathDoc = await LearningPath.findById(id).lean();
    if (!pathDoc) {
      return res.status(404).json({ message: 'Learning path not found.' });
    }

    const topics = await Topic.find({ pathId: id }).select('_id').lean();
    const topicIds = topics.map((t) => t._id);

    await Promise.all([
      deleteTopicsCascade(topicIds),
      Stage.deleteMany({ pathId: id }),
      User.updateMany({ activePathId: id }, { $set: { activePathId: null } }),
      LearningPath.deleteOne({ _id: id }),
    ]);

    return res.status(200).json({ message: 'Learning path deleted.' });
  } catch (err) {
    next(err);
  }
}

// ============================================================================
// Stages CRUD
// ============================================================================

async function listStages(req, res, next) {
  try {
    const filter = {};
    if (req.query.pathId) {
      assertValidObjectId(req.query.pathId, 'path ID');
      filter.pathId = req.query.pathId;
    }

    const stages = await Stage.find(filter)
      .sort({ pathId: 1, order: 1 })
      .populate('pathId', 'title')
      .lean();

    return res.status(200).json({ stages });
  } catch (err) {
    next(err);
  }
}

async function createStage(req, res, next) {
  try {
    const { pathId, title, description, order } = req.body;
    assertValidObjectId(pathId, 'pathId');

    if (!title?.trim() || order === undefined) {
      return res.status(400).json({ message: 'pathId, title, and order are required.' });
    }

    const pathExists = await LearningPath.exists({ _id: pathId });
    if (!pathExists) {
      return res.status(404).json({ message: 'Parent learning path not found.' });
    }

    const stage = await Stage.create({
      pathId,
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      order: Number(order),
    });

    const populated = await Stage.findById(stage._id).populate('pathId', 'title').lean();
    return res.status(201).json({ stage: populated });
  } catch (err) {
    next(err);
  }
}

async function updateStage(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'stage ID');

    const { title, description, order, pathId } = req.body;
    const updates = {};
    if (pathId !== undefined) {
      assertValidObjectId(pathId, 'pathId');
      updates.pathId = pathId;
    }
    if (title !== undefined) updates.title = String(title).trim();
    if (description !== undefined) updates.description = String(description).trim();
    if (order !== undefined) updates.order = Number(order);

    const stage = await Stage.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate('pathId', 'title')
      .lean();

    if (!stage) {
      return res.status(404).json({ message: 'Stage not found.' });
    }

    return res.status(200).json({ stage });
  } catch (err) {
    next(err);
  }
}

async function deleteStage(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'stage ID');

    const stage = await Stage.findById(id).lean();
    if (!stage) {
      return res.status(404).json({ message: 'Stage not found.' });
    }

    const topics = await Topic.find({ stageId: id }).select('_id').lean();
    await Promise.all([
      deleteTopicsCascade(topics.map((t) => t._id)),
      Stage.deleteOne({ _id: id }),
    ]);

    return res.status(200).json({ message: 'Stage deleted.' });
  } catch (err) {
    next(err);
  }
}

// ============================================================================
// Topics CRUD
// ============================================================================

async function listTopics(req, res, next) {
  try {
    const filter = {};
    if (req.query.pathId) {
      assertValidObjectId(req.query.pathId, 'pathId');
      filter.pathId = req.query.pathId;
    }
    if (req.query.stageId) {
      assertValidObjectId(req.query.stageId, 'stageId');
      filter.stageId = req.query.stageId;
    }

    const topics = await Topic.find(filter)
      .sort({ order: 1 })
      .populate('pathId', 'title')
      .populate('stageId', 'title order')
      .populate('prerequisites', 'title')
      .lean();

    return res.status(200).json({ topics });
  } catch (err) {
    next(err);
  }
}

async function createTopic(req, res, next) {
  try {
    const { pathId, stageId, title, description, order, prerequisites, passingScore } =
      req.body;
    assertValidObjectId(pathId, 'pathId');
    assertValidObjectId(stageId, 'stageId');

    if (!title?.trim() || order === undefined) {
      return res
        .status(400)
        .json({ message: 'pathId, stageId, title, and order are required.' });
    }

    const stage = await Stage.findById(stageId).lean();
    if (!stage || stage.pathId.toString() !== pathId) {
      return res.status(400).json({
        message: 'Selected stage does not belong to the specified learning path.',
      });
    }

    const prereqIds = Array.isArray(prerequisites) ? prerequisites : [];
    prereqIds.forEach((pid) => assertValidObjectId(pid, 'prerequisite topic ID'));

    const topic = await Topic.create({
      pathId,
      stageId,
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      order: Number(order),
      prerequisites: prereqIds,
      passingScore: passingScore !== undefined ? Number(passingScore) : 60,
    });

    const populated = await Topic.findById(topic._id)
      .populate('pathId', 'title')
      .populate('stageId', 'title order')
      .populate('prerequisites', 'title')
      .lean();

    return res.status(201).json({ topic: populated });
  } catch (err) {
    next(err);
  }
}

async function updateTopic(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'topic ID');

    const { pathId, stageId, title, description, order, prerequisites, passingScore } =
      req.body;

    const existing = await Topic.findById(id).lean();
    if (!existing) {
      return res.status(404).json({ message: 'Topic not found.' });
    }

    const nextPathId = pathId || existing.pathId.toString();
    const nextStageId = stageId || existing.stageId.toString();

    if (pathId !== undefined) assertValidObjectId(pathId, 'pathId');
    if (stageId !== undefined) assertValidObjectId(stageId, 'stageId');

    const stage = await Stage.findById(nextStageId).lean();
    if (!stage || stage.pathId.toString() !== nextPathId) {
      return res.status(400).json({
        message: 'Selected stage does not belong to the specified learning path.',
      });
    }

    const updates = {
      pathId: nextPathId,
      stageId: nextStageId,
    };

    if (title !== undefined) updates.title = String(title).trim();
    if (description !== undefined) updates.description = String(description).trim();
    if (order !== undefined) updates.order = Number(order);
    if (passingScore !== undefined) updates.passingScore = Number(passingScore);

    if (prerequisites !== undefined) {
      if (!Array.isArray(prerequisites)) {
        return res.status(400).json({ message: 'prerequisites must be an array.' });
      }
      for (const pid of prerequisites) {
        assertValidObjectId(pid, 'prerequisite topic ID');
        if (pid.toString() === id) {
          return res.status(400).json({ message: 'A topic cannot be a prerequisite of itself.' });
        }
      }
      updates.prerequisites = prerequisites;
    }

    const topic = await Topic.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate('pathId', 'title')
      .populate('stageId', 'title order')
      .populate('prerequisites', 'title')
      .lean();

    return res.status(200).json({ topic });
  } catch (err) {
    next(err);
  }
}

async function deleteTopic(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'topic ID');

    const topic = await Topic.findById(id).lean();
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found.' });
    }

    await deleteTopicsCascade([topic._id]);
    return res.status(200).json({ message: 'Topic deleted.' });
  } catch (err) {
    next(err);
  }
}

// ============================================================================
// Resources CRUD
// ============================================================================

async function listResources(req, res, next) {
  try {
    const filter = {};
    if (req.query.topicId) {
      assertValidObjectId(req.query.topicId, 'topicId');
      filter.topicId = req.query.topicId;
    }

    const resources = await Resource.find(filter)
      .sort({ createdAt: -1 })
      .populate({
        path: 'topicId',
        select: 'title pathId',
        populate: { path: 'pathId', select: 'title' },
      })
      .lean();

    return res.status(200).json({ resources });
  } catch (err) {
    next(err);
  }
}

async function createResource(req, res, next) {
  try {
    const { topicId, title, url, type } = req.body;
    assertValidObjectId(topicId, 'topicId');

    if (!title?.trim() || !url?.trim() || !type) {
      return res.status(400).json({ message: 'topicId, title, url, and type are required.' });
    }

    const topicExists = await Topic.exists({ _id: topicId });
    if (!topicExists) {
      return res.status(404).json({ message: 'Parent topic not found.' });
    }

    const resource = await Resource.create({
      topicId,
      title: title.trim(),
      url: url.trim(),
      type,
    });

    const populated = await Resource.findById(resource._id)
      .populate({
        path: 'topicId',
        select: 'title pathId',
        populate: { path: 'pathId', select: 'title' },
      })
      .lean();

    return res.status(201).json({ resource: populated });
  } catch (err) {
    next(err);
  }
}

async function updateResource(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'resource ID');

    const { topicId, title, url, type } = req.body;
    const updates = {};
    if (topicId !== undefined) {
      assertValidObjectId(topicId, 'topicId');
      updates.topicId = topicId;
    }
    if (title !== undefined) updates.title = String(title).trim();
    if (url !== undefined) updates.url = String(url).trim();
    if (type !== undefined) updates.type = type;

    const resource = await Resource.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate({
        path: 'topicId',
        select: 'title pathId',
        populate: { path: 'pathId', select: 'title' },
      })
      .lean();

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found.' });
    }

    return res.status(200).json({ resource });
  } catch (err) {
    next(err);
  }
}

async function deleteResource(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'resource ID');

    const deleted = await Resource.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ message: 'Resource not found.' });
    }

    return res.status(200).json({ message: 'Resource deleted.' });
  } catch (err) {
    next(err);
  }
}

// ============================================================================
// Quizzes CRUD
// ============================================================================

async function listQuizzes(req, res, next) {
  try {
    const quizzes = await Quiz.find()
      .sort({ createdAt: -1 })
      .populate({
        path: 'topicId',
        select: 'title pathId passingScore',
        populate: { path: 'pathId', select: 'title' },
      })
      .lean();

    return res.status(200).json({ quizzes });
  } catch (err) {
    next(err);
  }
}

async function createQuiz(req, res, next) {
  try {
    const { topicId, title, questions } = req.body;
    assertValidObjectId(topicId, 'topicId');

    if (!title?.trim()) {
      return res.status(400).json({ message: 'Quiz title is required.' });
    }

    const topicExists = await Topic.exists({ _id: topicId });
    if (!topicExists) {
      return res.status(404).json({ message: 'Topic not found.' });
    }

    const existingQuiz = await Quiz.exists({ topicId });
    if (existingQuiz) {
      return res
        .status(409)
        .json({ message: 'A quiz already exists for this topic. Edit it instead.' });
    }

    const validatedQuestions = validateQuizQuestions(questions);
    const quiz = await Quiz.create({
      topicId,
      title: title.trim(),
      questions: validatedQuestions,
    });

    const populated = await Quiz.findById(quiz._id)
      .populate({
        path: 'topicId',
        select: 'title pathId passingScore',
        populate: { path: 'pathId', select: 'title' },
      })
      .lean();

    return res.status(201).json({ quiz: populated });
  } catch (err) {
    next(err);
  }
}

async function updateQuiz(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'quiz ID');

    const { topicId, title, questions } = req.body;
    const updates = {};
    if (topicId !== undefined) {
      assertValidObjectId(topicId, 'topicId');
      updates.topicId = topicId;
    }
    if (title !== undefined) updates.title = String(title).trim();
    if (questions !== undefined) {
      updates.questions = validateQuizQuestions(questions);
    }

    const quiz = await Quiz.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate({
        path: 'topicId',
        select: 'title pathId passingScore',
        populate: { path: 'pathId', select: 'title' },
      })
      .lean();

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    return res.status(200).json({ quiz });
  } catch (err) {
    next(err);
  }
}

async function deleteQuiz(req, res, next) {
  try {
    const { id } = req.params;
    assertValidObjectId(id, 'quiz ID');

    const quiz = await Quiz.findById(id).lean();
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    await Promise.all([
      QuizAttempt.deleteMany({ quizId: id }),
      Quiz.deleteOne({ _id: id }),
    ]);

    return res.status(200).json({ message: 'Quiz deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAdminStats,
  listAdminStudents,
  listAdminPaths,
  createPath,
  updatePath,
  deletePath,
  listStages,
  createStage,
  updateStage,
  deleteStage,
  listTopics,
  createTopic,
  updateTopic,
  deleteTopic,
  listResources,
  createResource,
  updateResource,
  deleteResource,
  listQuizzes,
  createQuiz,
  updateQuiz,
  deleteQuiz,
};

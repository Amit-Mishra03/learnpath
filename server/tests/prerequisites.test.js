const jwt = require('jsonwebtoken');
const request = require('supertest');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'test_jwt_secret_learnpath';
process.env.NODE_ENV = 'test';

const app = require('../src/app');
const User = require('../src/models/User');
const Topic = require('../src/models/Topic');
const UserProgress = require('../src/models/UserProgress');
const { buildProgressMap, evaluateTopicEligibility } = require('../src/utils/progressHelpers');

describe('Prerequisite Locking & Progress Enforcement', () => {
  const studentId = '507f1f77bcf86cd799439021';
  const prereqTopicId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439031');
  const targetTopicId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439032');
  const pathId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439041');

  const studentToken = jwt.sign(
    { userId: studentId, role: 'student' },
    process.env.JWT_SECRET
  );

  beforeEach(() => {
    vi.spyOn(User, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue({
        _id: new mongoose.Types.ObjectId(studentId),
        name: 'Student',
        email: 'student@learnpath.dev',
        role: 'student',
      }),
    });
  });

  it('evaluateTopicEligibility marks topic locked until all prerequisites are completed', () => {
    const topic = {
      _id: targetTopicId,
      prerequisites: [{ _id: prereqTopicId, title: 'HTML5 & Semantic Markup' }],
    };

    const lockedResult = evaluateTopicEligibility(topic, buildProgressMap([]));
    expect(lockedResult.isUnlocked).toBe(false);
    expect(lockedResult.missingPrerequisites).toHaveLength(1);
    expect(lockedResult.missingPrerequisites[0].title).toBe('HTML5 & Semantic Markup');

    const unlockedResult = evaluateTopicEligibility(
      topic,
      buildProgressMap([{ topicId: prereqTopicId, status: 'completed' }])
    );
    expect(unlockedResult.isUnlocked).toBe(true);
    expect(unlockedResult.missingPrerequisites).toHaveLength(0);
  });

  it('blocks PATCH /api/progress/topic/:topicId with 400 when prerequisite is incomplete', async () => {
    vi.spyOn(Topic, 'findById').mockReturnValue({
      populate: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          _id: targetTopicId,
          pathId,
          title: 'Modern CSS',
          prerequisites: [{ _id: prereqTopicId, title: 'HTML5 & Semantic Markup' }],
        }),
      }),
    });

    vi.spyOn(UserProgress, 'find').mockReturnValue({
      lean: vi.fn().mockResolvedValue([
        { topicId: prereqTopicId, status: 'in_progress' },
      ]),
    });

    const res = await request(app)
      .patch(`/api/progress/topic/${targetTopicId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ status: 'completed' });

    expect(res.status).toBe(400);
    expect(res.body.missingPrerequisites).toEqual([
      { _id: prereqTopicId.toString(), title: 'HTML5 & Semantic Markup' },
    ]);
  });

  it('allows PATCH /api/progress/topic/:topicId when all prerequisites are completed', async () => {
    vi.spyOn(Topic, 'findById').mockReturnValue({
      populate: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          _id: targetTopicId,
          pathId,
          title: 'Modern CSS',
          prerequisites: [{ _id: prereqTopicId, title: 'HTML5 & Semantic Markup' }],
        }),
      }),
    });

    vi.spyOn(UserProgress, 'find').mockReturnValue({
      lean: vi.fn().mockResolvedValue([
        { topicId: prereqTopicId, status: 'completed' },
      ]),
    });

    vi.spyOn(UserProgress, 'findOneAndUpdate').mockReturnValue({
      lean: vi.fn().mockResolvedValue({
        userId: studentId,
        pathId,
        topicId: targetTopicId,
        status: 'completed',
        completedAt: new Date(),
      }),
    });

    const res = await request(app)
      .patch(`/api/progress/topic/${targetTopicId}`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ status: 'completed' });

    expect(res.status).toBe(200);
    expect(res.body.progress.status).toBe('completed');
  });
});

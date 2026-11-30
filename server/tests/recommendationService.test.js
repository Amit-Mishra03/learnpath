const jwt = require('jsonwebtoken');
const request = require('supertest');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'test_jwt_secret_learnpath';
process.env.NODE_ENV = 'test';

const app = require('../src/app');
const User = require('../src/models/User');
const { evaluateRecommendationRules } = require('../src/services/recommendationService');
const { buildProgressMap } = require('../src/utils/progressHelpers');

describe('Rule-Based Recommendation Engine (4 Rules)', () => {
  const activePath = { _id: 'path1', title: 'Full-Stack Web Development' };
  const orderedTopics = [
    {
      _id: 't1',
      title: 'HTML5',
      stageTitle: 'Stage 1: Foundations',
      order: 1,
      prerequisites: [],
      passingScore: 60,
    },
    {
      _id: 't2',
      title: 'CSS3',
      stageTitle: 'Stage 1: Foundations',
      order: 2,
      prerequisites: ['t1'],
      passingScore: 60,
    },
    {
      _id: 't3',
      title: 'JavaScript',
      stageTitle: 'Stage 1: Foundations',
      order: 3,
      prerequisites: ['t1', 't2'],
      passingScore: 65,
    },
  ];

  it('returns NO_ACTIVE_PATH when student has not selected a path', () => {
    const rec = evaluateRecommendationRules({
      activePath: null,
      orderedTopics: [],
      progressByTopicId: new Map(),
    });
    expect(rec.ruleTriggered).toBe('NO_ACTIVE_PATH');
    expect(rec.ctaPath).toBe('/paths');
  });

  it('Rule 1 (Weak Area Revision): prioritizes needsRevision over in-progress and next topics', () => {
    const rec = evaluateRecommendationRules({
      activePath,
      orderedTopics,
      progressByTopicId: buildProgressMap([
        { topicId: 't1', status: 'completed', bestScore: 33, needsRevision: true },
        { topicId: 't2', status: 'in_progress', bestScore: null, needsRevision: false },
      ]),
      latestAttemptByTopicId: new Map([['t1', { scorePercent: 33 }]]),
    });

    expect(rec.ruleTriggered).toBe('RULE_1_WEAK_AREA_REVISION');
    expect(rec.type).toBe('weak_area_revision');
    expect(rec.topic._id).toBe('t1');
    expect(rec.reason).toContain('You scored 33% on this topic (passing is 60%)');
  });

  it('Rule 2 (Continue In-Progress): recommends in_progress topic when no weak areas exist', () => {
    const rec = evaluateRecommendationRules({
      activePath,
      orderedTopics,
      progressByTopicId: buildProgressMap([
        { topicId: 't1', status: 'completed', bestScore: 100, needsRevision: false },
        { topicId: 't2', status: 'in_progress', bestScore: null, needsRevision: false },
      ]),
    });

    expect(rec.ruleTriggered).toBe('RULE_2_CONTINUE_IN_PROGRESS');
    expect(rec.topic._id).toBe('t2');
    expect(rec.ctaPath).toBe('/topics/t2');
  });

  it('Rule 3 (Next Eligible Topic): selects first not_started topic with all prerequisites completed', () => {
    const rec = evaluateRecommendationRules({
      activePath,
      orderedTopics,
      progressByTopicId: buildProgressMap([
        { topicId: 't1', status: 'completed', bestScore: 90, needsRevision: false },
      ]),
    });

    expect(rec.ruleTriggered).toBe('RULE_3_NEXT_ELIGIBLE_TOPIC');
    expect(rec.topic._id).toBe('t2');
    expect(rec.reason).toBe(
      'All prerequisites are complete. This is the next topic in your path.'
    );
  });

  it('Rule 4 (Path Complete): recommends choosing a new path once all topics are completed and passed', () => {
    const rec = evaluateRecommendationRules({
      activePath,
      orderedTopics,
      progressByTopicId: buildProgressMap([
        { topicId: 't1', status: 'completed', bestScore: 90, needsRevision: false },
        { topicId: 't2', status: 'completed', bestScore: 80, needsRevision: false },
        { topicId: 't3', status: 'completed', bestScore: 85, needsRevision: false },
      ]),
    });

    expect(rec.ruleTriggered).toBe('RULE_4_PATH_COMPLETE');
    expect(rec.type).toBe('path_complete');
    expect(rec.ctaPath).toBe('/paths');
  });

  it('GET /api/recommendations/next returns recommendation for authenticated student', async () => {
    const studentId = '507f1f77bcf86cd799439021';
    const token = jwt.sign({ userId: studentId, role: 'student' }, process.env.JWT_SECRET);

    vi.spyOn(User, 'findById')
      .mockReturnValueOnce({
        select: vi.fn().mockResolvedValue({
          _id: new mongoose.Types.ObjectId(studentId),
          role: 'student',
          activePathId: null,
        }),
      })
      .mockReturnValueOnce({
        select: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue({
            _id: new mongoose.Types.ObjectId(studentId),
            activePathId: null,
          }),
        }),
      });

    const res = await request(app)
      .get('/api/recommendations/next')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.recommendation.ruleTriggered).toBe('NO_ACTIVE_PATH');
  });
});

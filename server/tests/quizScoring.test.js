const jwt = require('jsonwebtoken');
const request = require('supertest');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'test_jwt_secret_learnpath';
process.env.NODE_ENV = 'test';

const app = require('../src/app');
const User = require('../src/models/User');
const Topic = require('../src/models/Topic');
const Quiz = require('../src/models/Quiz');
const QuizAttempt = require('../src/models/QuizAttempt');
const UserProgress = require('../src/models/UserProgress');
const { gradeQuizSubmission } = require('../src/utils/quizScoring');

describe('Quiz Scoring & Weak-Area Flagging', () => {
  const sampleQuestions = [
    {
      _id: 'q1',
      questionText: 'Q1',
      options: ['A', 'B', 'C'],
      correctOptionIndex: 1,
      explanation: 'B is right',
    },
    {
      _id: 'q2',
      questionText: 'Q2',
      options: ['A', 'B', 'C'],
      correctOptionIndex: 0,
      explanation: 'A is right',
    },
    {
      _id: 'q3',
      questionText: 'Q3',
      options: ['A', 'B', 'C'],
      correctOptionIndex: 2,
      explanation: 'C is right',
    },
  ];

  it('computes accurate percentage and pass/fail flags in gradeQuizSubmission', () => {
    const perfect = gradeQuizSubmission(sampleQuestions, [1, 0, 2], 60);
    expect(perfect.scorePercent).toBe(100);
    expect(perfect.correctCount).toBe(3);
    expect(perfect.passed).toBe(true);

    const borderlinePass = gradeQuizSubmission(sampleQuestions, [1, 0, 0], 60);
    expect(borderlinePass.scorePercent).toBe(67);
    expect(borderlinePass.passed).toBe(true);

    const weakScore = gradeQuizSubmission(sampleQuestions, [1, 2, 0], 60);
    expect(weakScore.scorePercent).toBe(33);
    expect(weakScore.passed).toBe(false);
  });

  it('rejects incomplete or out-of-range answers with 400', () => {
    expect(() => gradeQuizSubmission(sampleQuestions, [1], 60)).toThrow();
    expect(() => gradeQuizSubmission(sampleQuestions, [1, 0, 99], 60)).toThrow();
  });

  it('POST /api/quizzes/topic/:topicId/attempt flags needsRevision=true when below passingScore', async () => {
    const studentId = '507f1f77bcf86cd799439021';
    const topicId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439051');
    const pathId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439041');
    const quizId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439061');
    const token = jwt.sign({ userId: studentId, role: 'student' }, process.env.JWT_SECRET);

    vi.spyOn(User, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue({
        _id: new mongoose.Types.ObjectId(studentId),
        role: 'student',
      }),
    });

    vi.spyOn(Topic, 'findById').mockReturnValue({
      populate: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          _id: topicId,
          pathId,
          title: 'Async JS',
          prerequisites: [],
          passingScore: 60,
        }),
      }),
    });

    vi.spyOn(Quiz, 'findOne').mockReturnValue({
      lean: vi.fn().mockResolvedValue({
        _id: quizId,
        topicId,
        title: 'Async JS Quiz',
        questions: sampleQuestions,
      }),
    });

    vi.spyOn(QuizAttempt, 'create').mockImplementation(async (doc) => ({
      _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439071'),
      ...doc,
    }));

    vi.spyOn(UserProgress, 'findOne').mockReturnValue({
      lean: vi.fn().mockResolvedValue(null),
    });

    const updateSpy = vi.spyOn(UserProgress, 'findOneAndUpdate').mockReturnValue({
      lean: vi.fn().mockResolvedValue({
        bestScore: 33,
        needsRevision: true,
        status: 'in_progress',
      }),
    });

    const res = await request(app)
      .post(`/api/quizzes/topic/${topicId}/attempt`)
      .set('Authorization', `Bearer ${token}`)
      .send({ answers: [1, 2, 0] });

    expect(res.status).toBe(201);
    expect(res.body.results.scorePercent).toBe(33);
    expect(res.body.results.passed).toBe(false);
    expect(res.body.results.needsRevision).toBe(true);
    expect(updateSpy).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        $set: expect.objectContaining({
          bestScore: 33,
          needsRevision: true,
        }),
      }),
      expect.anything()
    );
  });

  it('POST /api/quizzes/topic/:topicId/attempt clears needsRevision on passing retake and keeps highest bestScore', async () => {
    const studentId = '507f1f77bcf86cd799439021';
    const topicId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439051');
    const pathId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439041');
    const quizId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439061');
    const token = jwt.sign({ userId: studentId, role: 'student' }, process.env.JWT_SECRET);

    vi.spyOn(User, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue({
        _id: new mongoose.Types.ObjectId(studentId),
        role: 'student',
      }),
    });

    vi.spyOn(Topic, 'findById').mockReturnValue({
      populate: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          _id: topicId,
          pathId,
          title: 'Async JS',
          prerequisites: [],
          passingScore: 60,
        }),
      }),
    });

    vi.spyOn(Quiz, 'findOne').mockReturnValue({
      lean: vi.fn().mockResolvedValue({
        _id: quizId,
        topicId,
        title: 'Async JS Quiz',
        questions: sampleQuestions,
      }),
    });

    vi.spyOn(QuizAttempt, 'create').mockImplementation(async (doc) => ({
      _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439072'),
      ...doc,
    }));

    vi.spyOn(UserProgress, 'findOne').mockReturnValue({
      lean: vi.fn().mockResolvedValue({
        bestScore: 90,
        needsRevision: true,
        status: 'in_progress',
      }),
    });

    const updateSpy = vi.spyOn(UserProgress, 'findOneAndUpdate').mockReturnValue({
      lean: vi.fn().mockResolvedValue({
        bestScore: 90,
        needsRevision: false,
        status: 'completed',
      }),
    });

    const res = await request(app)
      .post(`/api/quizzes/topic/${topicId}/attempt`)
      .set('Authorization', `Bearer ${token}`)
      .send({ answers: [1, 0, 0] }); // 67%

    expect(res.status).toBe(201);
    expect(res.body.results.scorePercent).toBe(67);
    expect(res.body.results.passed).toBe(true);
    expect(res.body.results.needsRevision).toBe(false);
    expect(res.body.results.bestScore).toBe(90);
    expect(updateSpy).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        $set: expect.objectContaining({
          bestScore: 90,
          needsRevision: false,
          status: 'completed',
        }),
      }),
      expect.anything()
    );
  });
});

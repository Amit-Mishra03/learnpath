const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const request = require('supertest');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'test_jwt_secret_learnpath';
process.env.NODE_ENV = 'test';

const app = require('../src/app');
const User = require('../src/models/User');
const LearningPath = require('../src/models/LearningPath');
const Stage = require('../src/models/Stage');
const Topic = require('../src/models/Topic');
const Resource = require('../src/models/Resource');
const Quiz = require('../src/models/Quiz');
const QuizAttempt = require('../src/models/QuizAttempt');
const UserProgress = require('../src/models/UserProgress');
const errorHandler = require('../src/middleware/errorHandler');

function mockUserDoc({ id, role = 'student', name = 'Test User', email = 'test@learnpath.dev' }) {
  return {
    _id: new mongoose.Types.ObjectId(id),
    name,
    email,
    role,
    activePathId: null,
    learningGoal: 'Full-Stack Web Developer',
    createdAt: new Date(),
  };
}

describe('JWT Authentication & RBAC Protection', () => {
  it('returns 200 on GET /api/health', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('blocks unauthenticated access to GET /api/auth/me with 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('rejects invalid JWT tokens with 401', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(res.status).toBe(401);
  });

  it('allows authenticated user profile fetch on GET /api/auth/me', async () => {
    const userId = '507f1f77bcf86cd799439011';
    const user = mockUserDoc({ id: userId, role: 'student' });
    const token = jwt.sign({ userId, role: 'student' }, process.env.JWT_SECRET);

    vi.spyOn(User, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue(user),
    });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe('test@learnpath.dev');
    expect(res.body.user.role).toBe('student');
  });

  it('blocks student role from admin route GET /api/admin/stats with 403', async () => {
    const studentId = '507f1f77bcf86cd799439012';
    const student = mockUserDoc({ id: studentId, role: 'student' });
    const token = jwt.sign({ userId: studentId, role: 'student' }, process.env.JWT_SECRET);

    vi.spyOn(User, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue(student),
    });

    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });

  it('allows admin role on GET /api/admin/stats and returns aggregated stats', async () => {
    const adminId = '507f1f77bcf86cd799439013';
    const admin = mockUserDoc({ id: adminId, role: 'admin', email: 'admin@learnpath.dev' });
    const token = jwt.sign({ userId: adminId, role: 'admin' }, process.env.JWT_SECRET);

    vi.spyOn(User, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue(admin),
    });
    vi.spyOn(User, 'countDocuments').mockResolvedValue(12);
    vi.spyOn(LearningPath, 'countDocuments').mockResolvedValue(2);
    vi.spyOn(Stage, 'countDocuments').mockResolvedValue(6);
    vi.spyOn(Topic, 'countDocuments').mockResolvedValue(18);
    vi.spyOn(Resource, 'countDocuments').mockResolvedValue(45);
    vi.spyOn(Quiz, 'countDocuments').mockResolvedValue(18);
    vi.spyOn(QuizAttempt, 'countDocuments').mockResolvedValue(30);
    vi.spyOn(UserProgress, 'countDocuments').mockResolvedValue(24);
    vi.spyOn(QuizAttempt, 'aggregate').mockResolvedValue([{ _id: null, avgScore: 81.4 }]);

    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.stats).toEqual({
      totalStudents: 12,
      totalPaths: 2,
      totalStages: 6,
      totalTopics: 18,
      totalResources: 45,
      totalQuizzes: 18,
      totalQuizAttempts: 30,
      totalCompletions: 24,
      averageQuizScore: 81,
    });
  });

  it('blocks admin role from student-only route POST /api/progress/select-path with 403', async () => {
    const adminId = '507f1f77bcf86cd799439013';
    const admin = mockUserDoc({ id: adminId, role: 'admin' });
    const token = jwt.sign({ userId: adminId, role: 'admin' }, process.env.JWT_SECRET);

    vi.spyOn(User, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue(admin),
    });

    const res = await request(app)
      .post('/api/progress/select-path')
      .set('Authorization', `Bearer ${token}`)
      .send({ pathId: '507f1f77bcf86cd799439099' });

    expect(res.status).toBe(403);
  });

  it('forces student role on public registration even if admin role is passed', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(null);
    vi.spyOn(bcrypt, 'hash').mockResolvedValue('hashed_pw');
    const createSpy = vi.spyOn(User, 'create').mockImplementation(async (doc) => ({
      _id: new mongoose.Types.ObjectId('507f1f77bcf86cd799439015'),
      ...doc,
      activePathId: null,
      createdAt: new Date(),
    }));

    const res = await request(app).post('/api/auth/register').send({
      name: 'New Student',
      email: 'new@learnpath.dev',
      password: 'Password123',
      role: 'admin',
    });

    expect(res.status).toBe(201);
    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'student' })
    );
    expect(res.body.user.role).toBe('student');
  });

  it('blocks student role from GET /api/admin/students with 403', async () => {
    const studentId = '507f1f77bcf86cd799439012';
    const student = mockUserDoc({ id: studentId, role: 'student' });
    const token = jwt.sign({ userId: studentId, role: 'student' }, process.env.JWT_SECRET);

    vi.spyOn(User, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue(student),
    });

    const res = await request(app)
      .get('/api/admin/students')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });

  it('allows admin role on GET /api/admin/students with completed topic counts', async () => {
    const adminId = '507f1f77bcf86cd799439013';
    const admin = mockUserDoc({ id: adminId, role: 'admin', email: 'admin@learnpath.dev' });
    const token = jwt.sign({ userId: adminId, role: 'admin' }, process.env.JWT_SECRET);
    const student1Id = new mongoose.Types.ObjectId('507f1f77bcf86cd799439021');
    const student2Id = new mongoose.Types.ObjectId('507f1f77bcf86cd799439022');

    vi.spyOn(User, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue(admin),
    });
    vi.spyOn(User, 'find').mockReturnValue({
      select: vi.fn().mockReturnValue({
        populate: vi.fn().mockReturnValue({
          sort: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue([
              {
                _id: student1Id,
                name: 'Aarav Sharma',
                email: 'aarav@learnpath.dev',
                phone: '9876543210',
                enrollment: {
                  enrollmentNumber: 'CS2024001',
                  institution: 'IIT Delhi',
                  department: 'CSE',
                  semester: '6th Semester',
                },
                learningGoal: 'Full-Stack Web Developer',
                activePathId: { _id: 'path1', title: 'Full-Stack Web Development' },
                createdAt: new Date('2026-01-10T00:00:00Z'),
              },
              {
                _id: student2Id,
                name: 'Priya Verma',
                email: 'priya@learnpath.dev',
                phone: '',
                learningGoal: 'Backend Engineer',
                activePathId: null,
                createdAt: new Date('2026-01-09T00:00:00Z'),
              },
            ]),
          }),
        }),
      }),
    });
    vi.spyOn(UserProgress, 'aggregate').mockResolvedValue([
      { _id: student1Id, completedTopicsCount: 5 },
    ]);

    const res = await request(app)
      .get('/api/admin/students')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.students).toHaveLength(2);
    expect(res.body.students[0].completedTopicsCount).toBe(5);
    expect(res.body.students[0].activePathId.title).toBe('Full-Stack Web Development');
    expect(res.body.students[1].completedTopicsCount).toBe(0);
  });

  it('allows admin role to view and update own settings via /api/users/me/settings and /personal', async () => {
    const adminId = '507f1f77bcf86cd799439013';
    const admin = mockUserDoc({
      id: adminId,
      role: 'admin',
      name: 'Platform Admin',
      email: 'admin@learnpath.dev',
    });
    admin.phone = '9999999999';
    admin.bio = 'Admin bio';
    admin.avatarUrl = '';
    admin.enrollment = {};
    const token = jwt.sign({ userId: adminId, role: 'admin' }, process.env.JWT_SECRET);

    vi.spyOn(User, 'findById').mockImplementation(() => ({
      select: vi.fn().mockReturnValue({
        then: (resolve) => Promise.resolve(admin).then(resolve),
        populate: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue(admin),
        }),
      }),
    }));
    const updatedAdmin = {
      ...admin,
      name: 'Updated Admin',
      bio: 'Updated bio',
    };
    vi.spyOn(User, 'findByIdAndUpdate').mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue(updatedAdmin),
      }),
    });

    const getRes = await request(app)
      .get('/api/users/me/settings')
      .set('Authorization', `Bearer ${token}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.user.role).toBe('admin');

    const putRes = await request(app)
      .put('/api/users/me/personal')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Updated Admin', bio: 'Updated bio', phone: '9999999999' });
    expect(putRes.status).toBe(200);
    expect(putRes.body.user.name).toBe('Updated Admin');
  });

  it('normalizes Mongoose errors cleanly in centralized errorHandler', () => {
    const createMockRes = () => {
      const r = { statusCode: 200, body: null };
      r.status = (code) => {
        r.statusCode = code;
        return r;
      };
      r.json = (payload) => {
        r.body = payload;
        return r;
      };
      return r;
    };

    const resCast = createMockRes();
    errorHandler({ name: 'CastError', path: 'topicId' }, {}, resCast, () => {});
    expect(resCast.statusCode).toBe(400);

    const resDup = createMockRes();
    errorHandler({ code: 11000, keyPattern: { email: 1 } }, {}, resDup, () => {});
    expect(resDup.statusCode).toBe(409);
  });
});

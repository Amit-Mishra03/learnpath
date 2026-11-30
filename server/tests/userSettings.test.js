const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const request = require('supertest');
const mongoose = require('mongoose');

process.env.JWT_SECRET = 'test_jwt_secret_learnpath';
process.env.NODE_ENV = 'test';

const app = require('../src/app');
const User = require('../src/models/User');
const LearningPath = require('../src/models/LearningPath');
const UserProgress = require('../src/models/UserProgress');
const QuizAttempt = require('../src/models/QuizAttempt');

describe('Student Registration Expansion & Settings API', () => {
  const studentId = '507f1f77bcf86cd799439021';
  const studentToken = jwt.sign(
    { userId: studentId, role: 'student' },
    process.env.JWT_SECRET
  );

  it('registers with legacy payload (without enrollment details) cleanly', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(null);
    vi.spyOn(bcrypt, 'hash').mockResolvedValue('hashed_pw');
    vi.spyOn(User, 'create').mockImplementation(async (doc) => ({
      _id: new mongoose.Types.ObjectId(studentId),
      ...doc,
      activePathId: null,
      createdAt: new Date(),
    }));

    const res = await request(app).post('/api/auth/register').send({
      name: 'Legacy Student',
      email: 'legacy@learnpath.dev',
      password: 'Password123',
      learningGoal: 'Backend Engineer',
    });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('student');
    expect(res.body.user.enrollment.semester).toBe(1);
  });

  it('registers with full academic enrollment details and rejects duplicate enrollmentNumber (409)', async () => {
    vi.spyOn(User, 'findOne')
      .mockResolvedValueOnce(null) // email check
      .mockResolvedValueOnce({ _id: 'existing' }); // enrollmentNumber check

    const res = await request(app).post('/api/auth/register').send({
      name: 'Aarav Sharma',
      email: 'aarav@learnpath.dev',
      password: 'Password123',
      phone: '+91 9876543210',
      enrollmentNumber: 'LP-2026-001',
      institution: 'NIE',
      department: 'CSE',
      semester: 7,
      learningGoal: 'Full-Stack Developer',
    });

    expect(res.status).toBe(409);
    expect(res.body.message).toContain('enrollment number');
  });

  it('GET /api/users/me/settings requires authentication (401)', async () => {
    const res = await request(app).get('/api/users/me/settings');
    expect(res.status).toBe(401);
  });

  it('GET /api/users/me/settings returns profile without passwordHash', async () => {
    const mockUser = {
      _id: new mongoose.Types.ObjectId(studentId),
      name: 'Aarav Sharma',
      email: 'student@learnpath.dev',
      role: 'student',
      phone: '+91 9876543210',
      bio: 'CS student',
      avatarUrl: '',
      learningGoal: 'Full-Stack',
      activePathId: { _id: 'p1', title: 'Full-Stack Web', category: 'Career Track', difficulty: 'Beginner' },
      enrollment: {
        enrollmentNumber: 'LP-2026-001',
        institution: 'NIE',
        department: 'CSE',
        semester: 7,
      },
      createdAt: new Date(),
    };

    vi.spyOn(User, 'findById')
      .mockReturnValueOnce({
        select: vi.fn().mockResolvedValue(mockUser),
      })
      .mockReturnValueOnce({
        select: vi.fn().mockReturnValue({
          populate: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue(mockUser),
          }),
        }),
      });

    const res = await request(app)
      .get('/api/users/me/settings')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.user.passwordHash).toBeUndefined();
    expect(res.body.user.enrollment.enrollmentNumber).toBe('LP-2026-001');
  });

  it('PUT /api/users/me/personal whitelists only personal fields and ignores role/email', async () => {
    vi.spyOn(User, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue({
        _id: new mongoose.Types.ObjectId(studentId),
        role: 'student',
      }),
    });

    const updateSpy = vi.spyOn(User, 'findByIdAndUpdate').mockReturnValue({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({
          _id: new mongoose.Types.ObjectId(studentId),
          name: 'Updated Name',
          email: 'student@learnpath.dev',
          role: 'student',
          phone: '9999999999',
          bio: 'Updated bio',
          avatarUrl: 'https://example.com/a.png',
          enrollment: { semester: 7 },
        }),
      }),
    });

    const res = await request(app)
      .put('/api/users/me/personal')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        name: 'Updated Name',
        phone: '9999999999',
        bio: 'Updated bio',
        avatarUrl: 'https://example.com/a.png',
        role: 'admin',
        email: 'hacked@learnpath.dev',
      });

    expect(res.status).toBe(200);
    expect(updateSpy).toHaveBeenCalledWith(
      expect.anything(),
      {
        $set: {
          name: 'Updated Name',
          phone: '9999999999',
          bio: 'Updated bio',
          avatarUrl: 'https://example.com/a.png',
        },
      },
      expect.anything()
    );
    expect(res.body.user.role).toBe('student');
  });

  it('PUT /api/users/me/enrollment switches activePathId without modifying progress or quiz attempts', async () => {
    const newPathId = new mongoose.Types.ObjectId('507f1f77bcf86cd799439088');

    vi.spyOn(User, 'findById').mockReturnValue({
      select: vi.fn().mockResolvedValue({
        _id: new mongoose.Types.ObjectId(studentId),
        role: 'student',
      }),
    });
    vi.spyOn(User, 'findOne').mockReturnValue({
      lean: vi.fn().mockResolvedValue(null),
    });
    vi.spyOn(LearningPath, 'exists').mockResolvedValue({ _id: newPathId });

    const progressDeleteSpy = vi.spyOn(UserProgress, 'deleteMany');
    const attemptDeleteSpy = vi.spyOn(QuizAttempt, 'deleteMany');

    vi.spyOn(User, 'findByIdAndUpdate').mockReturnValue({
      select: vi.fn().mockReturnValue({
        populate: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue({
            _id: new mongoose.Types.ObjectId(studentId),
            name: 'Aarav Sharma',
            email: 'student@learnpath.dev',
            role: 'student',
            activePathId: { _id: newPathId, title: 'DSA', category: 'Core CS', difficulty: 'Intermediate' },
            learningGoal: 'Crack Interviews',
            enrollment: {
              enrollmentNumber: 'LP-2026-002',
              institution: 'NIE',
              department: 'CSE',
              semester: 8,
            },
          }),
        }),
      }),
    });

    const res = await request(app)
      .put('/api/users/me/enrollment')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        enrollmentNumber: 'LP-2026-002',
        institution: 'NIE',
        department: 'CSE',
        semester: 8,
        learningGoal: 'Crack Interviews',
        activePathId: newPathId.toString(),
      });

    expect(res.status).toBe(200);
    expect(progressDeleteSpy).not.toHaveBeenCalled();
    expect(attemptDeleteSpy).not.toHaveBeenCalled();
    expect(res.body.user.enrollment.semester).toBe(8);
  });

  it('PUT /api/users/me/password verifies currentPassword and hashes newPassword (>= 8 chars)', async () => {
    const saveMock = vi.fn().mockResolvedValue(true);

    vi.spyOn(User, 'findById')
      .mockReturnValueOnce({
        select: vi.fn().mockResolvedValue({
          _id: new mongoose.Types.ObjectId(studentId),
          role: 'student',
        }),
      })
      .mockResolvedValueOnce({
        _id: new mongoose.Types.ObjectId(studentId),
        passwordHash: 'old_hash',
        save: saveMock,
      })
      .mockReturnValueOnce({
        select: vi.fn().mockResolvedValue({
          _id: new mongoose.Types.ObjectId(studentId),
          role: 'student',
        }),
      });

    vi.spyOn(bcrypt, 'compare').mockResolvedValue(true);
    vi.spyOn(bcrypt, 'hash').mockResolvedValue('new_hashed_pw');

    const res = await request(app)
      .put('/api/users/me/password')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        currentPassword: 'OldPassword123',
        newPassword: 'NewPassword123',
      });

    expect(res.status).toBe(200);
    expect(saveMock).toHaveBeenCalledTimes(1);

    const shortRes = await request(app)
      .put('/api/users/me/password')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        currentPassword: 'OldPassword123',
        newPassword: 'short',
      });
    expect(shortRes.status).toBe(400);
  });
});

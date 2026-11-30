const express = require('express');
const {
  getTopicQuiz,
  submitQuizAttempt,
  getMyQuizAttempts,
} = require('../controllers/quizController');
const { verifyToken, requireStudent } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken, requireStudent);
router.get('/attempts/me', getMyQuizAttempts);
router.get('/topic/:topicId', getTopicQuiz);
router.post('/topic/:topicId/attempt', submitQuizAttempt);

module.exports = router;

const express = require('express');
const { selectPath, updateTopicProgress } = require('../controllers/progressController');
const { verifyToken, requireStudent } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken, requireStudent);
router.post('/select-path', selectPath);
router.patch('/topic/:topicId', updateTopicProgress);

module.exports = router;

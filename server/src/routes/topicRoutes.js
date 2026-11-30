const express = require('express');
const { getTopicById } = require('../controllers/pathController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken);
router.get('/:topicId', getTopicById);

module.exports = router;

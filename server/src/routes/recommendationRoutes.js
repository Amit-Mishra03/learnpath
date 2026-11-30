const express = require('express');
const { getNextRecommendationController } = require('../controllers/recommendationController');
const { verifyToken, requireStudent } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken, requireStudent);
router.get('/next', getNextRecommendationController);

module.exports = router;

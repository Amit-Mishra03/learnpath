const express = require('express');
const { getDashboard } = require('../controllers/progressController');
const { verifyToken, requireStudent } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken, requireStudent);
router.get('/', getDashboard);

module.exports = router;

const express = require('express');
const { listPaths, getPathById } = require('../controllers/pathController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken);
router.get('/', listPaths);
router.get('/:pathId', getPathById);

module.exports = router;

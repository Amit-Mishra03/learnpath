const express = require('express');
const {
  getAdminStats,
  listAdminStudents,
  listAdminPaths,
  createPath,
  updatePath,
  deletePath,
  listStages,
  createStage,
  updateStage,
  deleteStage,
  listTopics,
  createTopic,
  updateTopic,
  deleteTopic,
  listResources,
  createResource,
  updateResource,
  deleteResource,
  listQuizzes,
  createQuiz,
  updateQuiz,
  deleteQuiz,
} = require('../controllers/adminController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken, requireAdmin);

router.get('/stats', getAdminStats);
router.get('/students', listAdminStudents);

router.get('/paths', listAdminPaths);
router.post('/paths', createPath);
router.put('/paths/:id', updatePath);
router.delete('/paths/:id', deletePath);

router.get('/stages', listStages);
router.post('/stages', createStage);
router.put('/stages/:id', updateStage);
router.delete('/stages/:id', deleteStage);

router.get('/topics', listTopics);
router.post('/topics', createTopic);
router.put('/topics/:id', updateTopic);
router.delete('/topics/:id', deleteTopic);

router.get('/resources', listResources);
router.post('/resources', createResource);
router.put('/resources/:id', updateResource);
router.delete('/resources/:id', deleteResource);

router.get('/quizzes', listQuizzes);
router.post('/quizzes', createQuiz);
router.put('/quizzes/:id', updateQuiz);
router.delete('/quizzes/:id', deleteQuiz);

module.exports = router;

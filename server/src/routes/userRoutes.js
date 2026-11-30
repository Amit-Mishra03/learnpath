const express = require('express');
const {
  getMySettings,
  updatePersonalDetails,
  updateEnrollmentDetails,
  updatePassword,
} = require('../controllers/userController');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(verifyToken);

router.get('/me/settings', getMySettings);
router.put('/me/personal', updatePersonalDetails);
router.put('/me/enrollment', updateEnrollmentDetails);
router.put('/me/password', updatePassword);

module.exports = router;

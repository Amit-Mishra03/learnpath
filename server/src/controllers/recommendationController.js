const { getNextRecommendation } = require('../services/recommendationService');

/**
 * GET /api/recommendations/next
 * Return explainable rule-based recommendation for the authenticated student.
 */
async function getNextRecommendationController(req, res, next) {
  try {
    const recommendation = await getNextRecommendation(req.user._id);
    return res.status(200).json({ recommendation });
  } catch (err) {
    next(err);
  }
}

module.exports = { getNextRecommendationController };

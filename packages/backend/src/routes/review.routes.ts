import { Router } from 'express';
import reviewController from '../controllers/review.controller';
import { authMiddleware } from '../middleware/authMiddleware';
import { validationMiddleware } from '../middleware/validationMiddleware';
import { validationSchemas } from '../utils/validation';

const router = Router();

/**
 * @route   GET /api/reviews
 * @desc    Get all reviews (admin only)
 * @access  Private (Admin)
 */
router.get(
  '/',
  authMiddleware,
  reviewController.getAllReviews
);

/**
 * @route   GET /api/reviews/user
 * @desc    Get current user's reviews
 * @access  Private
 */
router.get(
  '/user',
  authMiddleware,
  reviewController.getUserReviews
);

/**
 * @route   GET /api/reviews/property/:propertyId
 * @desc    Get reviews for a specific property
 * @access  Public
 */
router.get(
  '/property/:propertyId',
  validationMiddleware(validationSchemas.review.propertyReviews),
  reviewController.getPropertyReviews
);

/**
 * @route   GET /api/reviews/:id
 * @desc    Get review by ID
 * @access  Public
 */
router.get(
  '/:id',
  validationMiddleware(validationSchemas.review.id),
  reviewController.getReviewById
);

/**
 * @route   POST /api/reviews
 * @desc    Create new review
 * @access  Private
 */
router.post(
  '/',
  authMiddleware,
  validationMiddleware(validationSchemas.review.create),
  reviewController.createReview
);

/**
 * @route   PUT /api/reviews/:id
 * @desc    Update review
 * @access  Private
 */
router.put(
  '/:id',
  authMiddleware,
  validationMiddleware(validationSchemas.review.update),
  reviewController.updateReview
);

/**
 * @route   DELETE /api/reviews/:id
 * @desc    Delete review
 * @access  Private
 */
router.delete(
  '/:id',
  authMiddleware,
  validationMiddleware(validationSchemas.review.id),
  reviewController.deleteReview
);

/**
 * @route   POST /api/reviews/:id/verify
 * @desc    Verify review
 * @access  Private (Admin)
 */
router.post(
  '/:id/verify',
  authMiddleware,
  validationMiddleware(validationSchemas.review.id),
  reviewController.verifyReview
);

/**
 * @route   POST /api/reviews/:id/report
 * @desc    Report review
 * @access  Private
 */
router.post(
  '/:id/report',
  authMiddleware,
  validationMiddleware(validationSchemas.review.report),
  reviewController.reportReview
);

/**
 * @route   GET /api/reviews/statistics
 * @desc    Get review statistics
 * @access  Public
 */
router.get(
  '/statistics',
  reviewController.getReviewStatistics
);

/**
 * @route   GET /api/reviews/analytics
 * @desc    Get review analytics
 * @access  Private (Admin)
 */
router.get(
  '/analytics',
  authMiddleware,
  reviewController.getReviewAnalytics
);

/**
 * @route   GET /api/reviews/summary
 * @desc    Get review summary
 * @access  Public
 */
router.get(
  '/summary',
  reviewController.getReviewSummary
);

/**
 * @route   GET /api/reviews/trends
 * @desc    Get review trends
 * @access  Public
 */
router.get(
  '/trends',
  reviewController.getReviewTrends
);

/**
 * @route   GET /api/reviews/insights
 * @desc    Get review insights
 * @access  Private (Admin)
 */
router.get(
  '/insights',
  authMiddleware,
  reviewController.getReviewInsights
);

/**
 * @route   GET /api/reviews/moderation/queue
 * @desc    Get review moderation queue
 * @access  Private (Admin)
 */
router.get(
  '/moderation/queue',
  authMiddleware,
  reviewController.getReviewModerationQueue
);

/**
 * @route   POST /api/reviews/moderation/:id/assign
 * @desc    Assign review for moderation
 * @access  Private (Admin)
 */
router.post(
  '/moderation/:id/assign',
  authMiddleware,
  validationMiddleware(validationSchemas.review.id),
  reviewController.assignReviewForModeration
);

/**
 * @route   GET /api/reviews/categories
 * @desc    Get review categories
 * @access  Public
 */
router.get(
  '/categories',
  reviewController.getReviewCategories
);

/**
 * @route   GET /api/reviews/statuses
 * @desc    Get review statuses
 * @access  Public
 */
router.get(
  '/statuses',
  reviewController.getReviewStatuses
);

export default router;
import { Router } from 'express';
import dashboardController from '../controllers/dashboard.controller';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

/**
 * @route   GET /api/dashboard/user
 * @desc    Get user dashboard
 * @access  Private
 */
router.get(
  '/user',
  authMiddleware,
  dashboardController.getUserDashboard
);

/**
 * @route   GET /api/dashboard/landlord
 * @desc    Get landlord dashboard
 * @access  Private
 */
router.get(
  '/landlord',
  authMiddleware,
  dashboardController.getLandlordDashboard
);

/**
 * @route   GET /api/dashboard/admin
 * @desc    Get admin dashboard
 * @access  Private (Admin)
 */
router.get(
  '/admin',
  authMiddleware,
  dashboardController.getAdminDashboard
);

/**
 * @route   GET /api/dashboard/analytics
 * @desc    Get dashboard analytics
 * @access  Private
 */
router.get(
  '/analytics',
  authMiddleware,
  dashboardController.getDashboardAnalytics
);

/**
 * @route   GET /api/dashboard/charts
 * @desc    Get dashboard charts data
 * @access  Private
 */
router.get(
  '/charts',
  authMiddleware,
  dashboardController.getDashboardCharts
);

/**
 * @route   GET /api/dashboard/widgets
 * @desc    Get dashboard widgets
 * @access  Private
 */
router.get(
  '/widgets',
  authMiddleware,
  dashboardController.getDashboardWidgets
);

/**
 * @route   PUT /api/dashboard/preferences
 * @desc    Update dashboard preferences
 * @access  Private
 */
router.put(
  '/preferences',
  authMiddleware,
  dashboardController.updateDashboardPreferences
);

/**
 * @route   GET /api/dashboard/preferences
 * @desc    Get dashboard preferences
 * @access  Private
 */
router.get(
  '/preferences',
  authMiddleware,
  dashboardController.getDashboardPreferences
);

/**
 * @route   GET /api/dashboard/export
 * @desc    Export dashboard data
 * @access  Private
 */
router.get(
  '/export',
  authMiddleware,
  dashboardController.exportDashboardData
);

/**
 * @route   GET /api/dashboard/insights
 * @desc    Get dashboard insights
 * @access  Private
 */
router.get(
  '/insights',
  authMiddleware,
  dashboardController.getDashboardInsights
);

/**
 * @route   POST /api/dashboard/refresh
 * @desc    Refresh dashboard data
 * @access  Private
 */
router.post(
  '/refresh',
  authMiddleware,
  dashboardController.refreshDashboardData
);

export default router;

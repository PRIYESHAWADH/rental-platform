import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { authMiddleware } from '../middleware/authMiddleware';
import { validationMiddleware } from '../middleware/validationMiddleware';
import { validationSchemas } from '../utils/validation';

const router = Router();
const adminController = new AdminController();

/**
 * @route   GET /api/admin/health
 * @desc    Get system health
 * @access  Private (Admin)
 */
router.get(
  '/health',
  authMiddleware,
  adminController.getSystemHealth
);

/**
 * @route   GET /api/admin/metrics
 * @desc    Get system metrics
 * @access  Private (Admin)
 */
router.get(
  '/metrics',
  authMiddleware,
  adminController.getSystemMetrics
);

/**
 * @route   GET /api/admin/performance
 * @desc    Get performance metrics
 * @access  Private (Admin)
 */
router.get(
  '/performance',
  authMiddleware,
  adminController.getPerformanceMetrics
);

/**
 * @route   GET /api/admin/errors
 * @desc    Get error logs
 * @access  Private (Admin)
 */
router.get(
  '/errors',
  authMiddleware,
  adminController.getErrorLogs
);

/**
 * @route   GET /api/admin/alerts
 * @desc    Get system alerts
 * @access  Private (Admin)
 */
router.get(
  '/alerts',
  authMiddleware,
  adminController.getSystemAlerts
);

/**
 * @route   POST /api/admin/alerts/:id/acknowledge
 * @desc    Acknowledge alert
 * @access  Private (Admin)
 */
router.post(
  '/alerts/:id/acknowledge',
  authMiddleware,
  adminController.acknowledgeAlert
);

/**
 * @route   GET /api/admin/database
 * @desc    Get database stats
 * @access  Private (Admin)
 */
router.get(
  '/database',
  authMiddleware,
  adminController.getDatabaseStats
);

/**
 * @route   GET /api/admin/cache
 * @desc    Get cache stats
 * @access  Private (Admin)
 */
router.get(
  '/cache',
  authMiddleware,
  adminController.getCacheStats
);

/**
 * @route   POST /api/admin/cache/clear
 * @desc    Clear cache
 * @access  Private (Admin)
 */
router.post(
  '/cache/clear',
  authMiddleware,
  adminController.clearCache
);

/**
 * @route   GET /api/admin/users/activity
 * @desc    Get user activity logs
 * @access  Private (Admin)
 */
router.get(
  '/users/activity',
  authMiddleware,
  adminController.getUserActivityLogs
);

/**
 * @route   GET /api/admin/api/usage
 * @desc    Get API usage stats
 * @access  Private (Admin)
 */
router.get(
  '/api/usage',
  authMiddleware,
  adminController.getApiUsageStats
);

/**
 * @route   GET /api/admin/config
 * @desc    Get system configuration
 * @access  Private (Admin)
 */
router.get(
  '/config',
  authMiddleware,
  adminController.getSystemConfiguration
);

/**
 * @route   PUT /api/admin/config
 * @desc    Update system configuration
 * @access  Private (Admin)
 */
router.put(
  '/config',
  authMiddleware,
  adminController.updateSystemConfiguration
);

/**
 * @route   GET /api/admin/maintenance/tasks
 * @desc    Get maintenance tasks
 * @access  Private (Admin)
 */
router.get(
  '/maintenance/tasks',
  authMiddleware,
  adminController.getMaintenanceTasks
);

/**
 * @route   POST /api/admin/maintenance/tasks/:id/run
 * @desc    Run maintenance task
 * @access  Private (Admin)
 */
router.post(
  '/maintenance/tasks/:id/run',
  authMiddleware,
  adminController.runMaintenanceTask
);

/**
 * @route   GET /api/admin/recommendations
 * @desc    Get system recommendations
 * @access  Private (Admin)
 */
router.get(
  '/recommendations',
  authMiddleware,
  adminController.getSystemRecommendations
);

/**
 * @route   GET /api/admin/dashboard
 * @desc    Get admin dashboard
 * @access  Private (Admin)
 */
router.get(
  '/dashboard',
  authMiddleware,
  adminController.getAdminDashboard
);

export default router;

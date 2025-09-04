import { Router } from 'express';
import notificationController from '../controllers/notification.controller';
import { authMiddleware } from '../middleware/authMiddleware';
import { validationMiddleware } from '../middleware/validationMiddleware';
import { validationSchemas } from '../utils/validation';

const router = Router();

/**
 * @route   GET /api/notifications
 * @desc    Get all notifications (admin only)
 * @access  Private (Admin)
 */
router.get(
  '/',
  authMiddleware,
  notificationController.getAllNotifications
);

/**
 * @route   GET /api/notifications/user
 * @desc    Get current user's notifications
 * @access  Private
 */
router.get(
  '/user',
  authMiddleware,
  validationMiddleware(validationSchemas.notification.userNotifications),
  notificationController.getUserNotifications
);

/**
 * @route   GET /api/notifications/:id
 * @desc    Get notification by ID
 * @access  Private
 */
router.get(
  '/:id',
  authMiddleware,
  validationMiddleware(validationSchemas.notification.id),
  notificationController.getNotificationById
);

/**
 * @route   POST /api/notifications
 * @desc    Create new notification
 * @access  Private
 */
router.post(
  '/',
  authMiddleware,
  validationMiddleware(validationSchemas.notification.create),
  notificationController.createNotification
);

/**
 * @route   POST /api/notifications/bulk
 * @desc    Create bulk notifications
 * @access  Private
 */
router.post(
  '/bulk',
  authMiddleware,
  notificationController.createBulkNotifications
);

/**
 * @route   PATCH /api/notifications/:id/read
 * @desc    Mark notification as read
 * @access  Private
 */
router.patch(
  '/:id/read',
  authMiddleware,
  validationMiddleware(validationSchemas.notification.markRead),
  notificationController.markNotificationAsRead
);

/**
 * @route   PATCH /api/notifications/read-all
 * @desc    Mark all notifications as read
 * @access  Private
 */
router.patch(
  '/read-all',
  authMiddleware,
  notificationController.markAllNotificationsAsRead
);

/**
 * @route   DELETE /api/notifications/:id
 * @desc    Delete notification
 * @access  Private
 */
router.delete(
  '/:id',
  authMiddleware,
  validationMiddleware(validationSchemas.notification.id),
  notificationController.deleteNotification
);

/**
 * @route   DELETE /api/notifications/user/all
 * @desc    Delete all user notifications
 * @access  Private
 */
router.delete(
  '/user/all',
  authMiddleware,
  notificationController.deleteAllUserNotifications
);

/**
 * @route   GET /api/notifications/unread/count
 * @desc    Get unread notification count
 * @access  Private
 */
router.get(
  '/unread/count',
  authMiddleware,
  notificationController.getUnreadNotificationCount
);

/**
 * @route   POST /api/notifications/system
 * @desc    Create system notification
 * @access  Private (Admin)
 */
router.post(
  '/system',
  authMiddleware,
  notificationController.createSystemNotification
);

/**
 * @route   POST /api/notifications/property
 * @desc    Create property notification
 * @access  Private
 */
router.post(
  '/property',
  authMiddleware,
  notificationController.createPropertyNotification
);

/**
 * @route   POST /api/notifications/booking
 * @desc    Create booking notification
 * @access  Private
 */
router.post(
  '/booking',
  authMiddleware,
  notificationController.createBookingNotification
);

/**
 * @route   GET /api/notifications/types
 * @desc    Get notification types
 * @access  Public
 */
router.get(
  '/types',
  notificationController.getNotificationTypes
);

/**
 * @route   GET /api/notifications/channels
 * @desc    Get notification channels
 * @access  Public
 */
router.get(
  '/channels',
  notificationController.getNotificationChannels
);

/**
 * @route   PUT /api/notifications/preferences
 * @desc    Update notification preferences
 * @access  Private
 */
router.put(
  '/preferences',
  authMiddleware,
  notificationController.updateNotificationPreferences
);

/**
 * @route   GET /api/notifications/preferences
 * @desc    Get notification preferences
 * @access  Private
 */
router.get(
  '/preferences',
  authMiddleware,
  notificationController.getNotificationPreferences
);

/**
 * @route   POST /api/notifications/test
 * @desc    Test notification
 * @access  Private
 */
router.post(
  '/test',
  authMiddleware,
  notificationController.testNotification
);

/**
 * @route   GET /api/notifications/statistics
 * @desc    Get notification statistics
 * @access  Private (Admin)
 */
router.get(
  '/statistics',
  authMiddleware,
  notificationController.getNotificationStatistics
);

export default router;
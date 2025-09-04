import { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../services/notification.service';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';
import { validateData, notificationSchemas } from '../utils/validation';
import { cacheService } from '../utils/cache';
import { cacheUtils } from '../utils/cache';

/**
 * Notification Controller
 * 
 * Handles all notification-related HTTP requests including:
 * - Create, read, update notifications
 * - Notification preferences and settings
 * - Bulk notification operations
 */
export class NotificationController {
  private notificationService: NotificationService;

  constructor() {
    this.notificationService = new NotificationService();
  }

  /**
   * Create a new notification
   */
  public createNotification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(notificationSchemas.create, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const notificationData = validation.data;
      const notification = await this.notificationService.createNotification(notificationData, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.NOTIFICATION);

      logger.info('Notification created successfully', { notificationId: notification.id, userId });
      
      res.status(201).json({
        success: true,
        message: 'Notification created successfully',
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Create bulk notifications
   */
  public createBulkNotifications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(notificationSchemas.createBulk, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const { notifications, userIds } = validation.data;
      const result = await this.notificationService.createBulkNotifications(notifications, userIds, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.NOTIFICATION);

      logger.info('Bulk notifications created successfully', { count: result.length, createdBy: userId });
      
      res.status(201).json({
        success: true,
        message: 'Bulk notifications created successfully',
        data: result,
        count: result.length,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user notifications
   */
  public getUserNotifications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, type, channel, isRead, startDate, endDate } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        type: type as string,
        channel: channel as string,
        isRead: isRead === 'true' ? true : isRead === 'false' ? false : undefined,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
      };

      const notifications = await this.notificationService.getUserNotifications(userId, filters);

      res.status(200).json({
        success: true,
        data: notifications,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: notifications.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get notification by ID
   */
  public getNotificationById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const notification = await this.notificationService.getNotificationById(id, userId);

      if (!notification) {
        throw new ApiError('Notification not found', 404);
      }

      res.status(200).json({
        success: true,
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Mark notification as read
   */
  public markNotificationAsRead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const notification = await this.notificationService.markNotificationAsRead(id, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.NOTIFICATION);

      logger.info('Notification marked as read', { notificationId: id, userId });
      
      res.status(200).json({
        success: true,
        message: 'Notification marked as read successfully',
        data: notification,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Mark all notifications as read
   */
  public markAllNotificationsAsRead = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { type, channel } = req.query;
      
      const filters = {
        type: type as string,
        channel: channel as string,
      };

      const result = await this.notificationService.markAllNotificationsAsRead(userId, filters);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.NOTIFICATION);

      logger.info('All notifications marked as read', { userId, count: result.count });
      
      res.status(200).json({
        success: true,
        message: 'All notifications marked as read successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete notification
   */
  public deleteNotification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      await this.notificationService.deleteNotification(id, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.NOTIFICATION);

      logger.info('Notification deleted', { notificationId: id, userId });
      
      res.status(200).json({
        success: true,
        message: 'Notification deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete all user notifications
   */
  public deleteAllUserNotifications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { type, channel, isRead } = req.query;
      
      const filters = {
        type: type as string,
        channel: channel as string,
        isRead: isRead === 'true' ? true : isRead === 'false' ? false : undefined,
      };

      const result = await this.notificationService.deleteAllUserNotifications(userId, filters);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.NOTIFICATION);

      logger.info('All user notifications deleted', { userId, count: result.count });
      
      res.status(200).json({
        success: true,
        message: 'All notifications deleted successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get unread notification count
   */
  public getUnreadNotificationCount = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { type, channel } = req.query;
      
      const filters = {
        type: type as string,
        channel: channel as string,
      };

      const count = await this.notificationService.getUnreadNotificationCount(userId, filters);

      res.status(200).json({
        success: true,
        data: { count },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all notifications (admin only)
   */
  public getAllNotifications = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, type, channel, isRead, userId: targetUserId, startDate, endDate } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        type: type as string,
        channel: channel as string,
        isRead: isRead === 'true' ? true : isRead === 'false' ? false : undefined,
        userId: targetUserId as string,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
      };

      const notifications = await this.notificationService.getAllNotifications(filters, userId);

      res.status(200).json({
        success: true,
        data: notifications,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: notifications.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Create system notification
   */
  public createSystemNotification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(notificationSchemas.createSystem, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const { title, message, type, targetUsers, targetRoles, targetProperties } = validation.data;
      const notifications = await this.notificationService.createSystemNotification({
        title,
        message,
        type,
        targetUsers,
        targetRoles,
        targetProperties,
      }, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.NOTIFICATION);

      logger.info('System notification created successfully', { count: notifications.length, createdBy: userId });
      
      res.status(201).json({
        success: true,
        message: 'System notification created successfully',
        data: notifications,
        count: notifications.length,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Create property notification
   */
  public createPropertyNotification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(notificationSchemas.createProperty, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const { propertyId, title, message, type, targetUsers } = validation.data;
      const notifications = await this.notificationService.createPropertyNotification(propertyId, {
        title,
        message,
        type,
        targetUsers,
      }, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.NOTIFICATION);

      logger.info('Property notification created successfully', { propertyId, count: notifications.length, createdBy: userId });
      
      res.status(201).json({
        success: true,
        message: 'Property notification created successfully',
        data: notifications,
        count: notifications.length,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Create booking notification
   */
  public createBookingNotification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(notificationSchemas.createBooking, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const { bookingId, title, message, type, targetUsers } = validation.data;
      const notifications = await this.notificationService.createBookingNotification(bookingId, {
        title,
        message,
        type,
        targetUsers,
      }, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.NOTIFICATION);

      logger.info('Booking notification created successfully', { bookingId, count: notifications.length, createdBy: userId });
      
      res.status(201).json({
        success: true,
        message: 'Booking notification created successfully',
        data: notifications,
        count: notifications.length,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get notification types
   */
  public getNotificationTypes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const types = await this.notificationService.getNotificationTypes();

      res.status(200).json({
        success: true,
        data: types,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get notification channels
   */
  public getNotificationChannels = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const channels = await this.notificationService.getNotificationChannels();

      res.status(200).json({
        success: true,
        data: channels,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update notification preferences
   */
  public updateNotificationPreferences = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(notificationSchemas.updatePreferences, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const preferences = validation.data;
      const result = await this.notificationService.updateNotificationPreferences(userId, preferences);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.NOTIFICATION);

      logger.info('Notification preferences updated', { userId });
      
      res.status(200).json({
        success: true,
        message: 'Notification preferences updated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get notification preferences
   */
  public getNotificationPreferences = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const preferences = await this.notificationService.getNotificationPreferences(userId);

      res.status(200).json({
        success: true,
        data: preferences,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Test notification
   */
  public testNotification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { channel, type } = req.body;
      
      if (!channel) {
        throw new ApiError('Channel is required', 400);
      }

      const result = await this.notificationService.testNotification(userId, channel, type);

      logger.info('Test notification sent', { userId, channel, type });
      
      res.status(200).json({
        success: true,
        message: 'Test notification sent successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get notification statistics
   */
  public getNotificationStatistics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { startDate, endDate, type, channel } = req.query;
      
      const filters = {
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        type: type as string,
        channel: channel as string,
      };

      const stats = await this.notificationService.getNotificationStatistics(filters, userId);

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new NotificationController();
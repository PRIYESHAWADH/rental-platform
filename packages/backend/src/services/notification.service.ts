import { PrismaClient, Notification, Prisma } from '@prisma/client';
import { db } from './database.service';
import { ApiError } from '../utils/apiError';
import { NotificationType } from '../utils/constants';
import { logger } from '../utils/logger';
import { sendEmail } from '../utils/email';

/**
 * Notification Service
 * 
 * This service handles notification-related operations including notification creation,
 * retrieval, updates, and deletion.
 */
export class NotificationService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = db.getClient();
  }

  /**
   * Create a new notification
   * @param notificationData Notification data
   */
  public async createNotification(notificationData: any): Promise<Notification> {
    try {
      // Check if user exists
      const user = await this.prisma.user.findUnique({
        where: { id: notificationData.userId },
      });

      if (!user) {
        throw new ApiError('User not found', 404);
      }

      // Create notification
      const notification = await this.prisma.notification.create({
        data: {
          userId: notificationData.userId,
          title: notificationData.title,
          message: notificationData.message,
          type: notificationData.type || 'INFO',
          link: notificationData.link,
          relatedEntityType: notificationData.relatedEntityType,
          relatedEntityId: notificationData.relatedEntityId,
          isRead: false,
        },
      });

      // Send email notification if user has email notifications enabled
      if (user.emailNotificationPreferences?.emailNotifications) {
        try {
          // Create a simple email template for notifications
          const notificationTemplate = {
            subject: notificationData.title,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2>${notificationData.title}</h2>
                <p>${notificationData.message}</p>
                ${notificationData.link ? `<p><a href="${notificationData.link}">View Details</a></p>` : ''}
                <p>Thank you,<br>The Rental Platform Team</p>
              </div>
            `,
            text: notificationData.message,
          };
          
          await sendEmail(user.email, notificationData.title, notificationTemplate);
        } catch (emailError) {
          logger.error('Failed to send email notification:', emailError);
          // Don't fail the notification creation if email fails
        }
      }

      return notification;
    } catch (error) {
      logger.error('Error creating notification:', error);
      throw error;
    }
  }

  /**
   * Create multiple notifications for multiple users
   * @param notificationData Notification data
   * @param userIds Array of user IDs
   */
  public async createBulkNotifications(
    notificationData: any,
    userIds: string[]
  ): Promise<Notification[]> {
    try {
      // Check if users exist
      const users = await this.prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, email: true, emailNotificationPreferences: true },
      });

      if (users.length === 0) {
        throw new ApiError('No valid users found', 400);
      }

      // Create notifications
      const notifications = await this.prisma.notification.createMany({
        data: userIds.map(userId => ({
          userId,
          title: notificationData.title,
          message: notificationData.message,
          type: notificationData.type || 'INFO',
          link: notificationData.link,
          relatedEntityType: notificationData.relatedEntityType,
          relatedEntityId: notificationData.relatedEntityId,
          isRead: false,
        })),
      });

      // Send email notifications
      for (const user of users) {
        if (user.emailNotificationPreferences?.emailNotifications) {
          try {
            // Create a simple email template for notifications
            const notificationTemplate = {
              subject: notificationData.title,
              html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                  <h2>${notificationData.title}</h2>
                  <p>${notificationData.message}</p>
                  ${notificationData.link ? `<p><a href="${notificationData.link}">View Details</a></p>` : ''}
                  <p>Thank you,<br>The Rental Platform Team</p>
                </div>
              `,
              text: notificationData.message,
            };
            
            await sendEmail(user.email, notificationData.title, notificationTemplate);
          } catch (emailError) {
            logger.error(`Failed to send email notification to ${user.email}:`, emailError);
            // Continue with other users
          }
        }
      }

      // Return the created notifications
      return await this.prisma.notification.findMany({
        where: {
          userId: { in: userIds },
          title: notificationData.title,
          message: notificationData.message,
          type: notificationData.type || 'INFO',
        },
        orderBy: { createdAt: 'desc' },
      });
    } catch (error) {
      logger.error('Error creating bulk notifications:', error);
      throw error;
    }
  }

  /**
   * Get user notifications
   * @param userId User ID
   * @param page Page number
   * @param limit Items per page
   * @param filters Filters to apply
   */
  public async getUserNotifications(
    userId: string,
    page: number = 1,
    limit: number = 10,
    filters: any = {}
  ): Promise<{
    notifications: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    unreadCount: number;
  }> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause from filters
      const where: Prisma.NotificationWhereInput = {
        userId: userId,
      };

      if (filters.type) {
        where.type = filters.type as NotificationType;
      }

      if (filters.isRead !== undefined) {
        where.isRead = filters.isRead === 'true';
      }

      if (filters.relatedEntityType) {
        where.relatedEntityType = filters.relatedEntityType;
      }

      if (filters.relatedEntityId) {
        where.relatedEntityId = filters.relatedEntityId;
      }

      // Get notifications with pagination
      const [notifications, total, unreadCount] = await Promise.all([
        this.prisma.notification.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.notification.count({ where }),
        this.prisma.notification.count({
          where: { userId: userId, isRead: false },
        }),
      ]);

      return {
        notifications,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        unreadCount,
      };
    } catch (error) {
      logger.error('Error getting user notifications:', error);
      throw error;
    }
  }

  /**
   * Get notification by ID
   * @param notificationId Notification ID
   * @param userId User ID (for authorization)
   */
  public async getNotificationById(notificationId: string, userId: string): Promise<Notification> {
    try {
      const notification = await this.prisma.notification.findUnique({
        where: { id: notificationId },
      });

      if (!notification) {
        throw new ApiError('Notification not found', 404);
      }

      // Check if user is authorized to view this notification
      if (notification.userId !== userId) {
        throw new ApiError('You are not authorized to view this notification', 403);
      }

      return notification;
    } catch (error) {
      logger.error('Error getting notification by ID:', error);
      throw error;
    }
  }

  /**
   * Mark notification as read
   * @param notificationId Notification ID
   * @param userId User ID (for authorization)
   */
  public async markNotificationAsRead(notificationId: string, userId: string): Promise<Notification> {
    try {
      // Check if notification exists
      const notification = await this.prisma.notification.findUnique({
        where: { id: notificationId },
      });

      if (!notification) {
        throw new ApiError('Notification not found', 404);
      }

      // Check if user is authorized to update this notification
      if (notification.userId !== userId) {
        throw new ApiError('You are not authorized to update this notification', 403);
      }

      // Update notification
      const updatedNotification = await this.prisma.notification.update({
        where: { id: notificationId },
        data: {
          isRead: true,
          readAt: new Date(),
        },
      });

      return updatedNotification;
    } catch (error) {
      logger.error('Error marking notification as read:', error);
      throw error;
    }
  }

  /**
   * Mark all user notifications as read
   * @param userId User ID
   */
  public async markAllNotificationsAsRead(userId: string): Promise<{ count: number }> {
    try {
      const result = await this.prisma.notification.updateMany({
        where: {
          userId: userId,
          isRead: false,
        },
        data: {
          isRead: true,
          readAt: new Date(),
        },
      });

      return { count: result.count };
    } catch (error) {
      logger.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  /**
   * Delete notification
   * @param notificationId Notification ID
   * @param userId User ID (for authorization)
   */
  public async deleteNotification(notificationId: string, userId: string): Promise<void> {
    try {
      // Check if notification exists
      const notification = await this.prisma.notification.findUnique({
        where: { id: notificationId },
      });

      if (!notification) {
        throw new ApiError('Notification not found', 404);
      }

      // Check if user is authorized to delete this notification
      if (notification.userId !== userId) {
        throw new ApiError('You are not authorized to delete this notification', 403);
      }

      // Delete notification
      await this.prisma.notification.delete({
        where: { id: notificationId },
      });
    } catch (error) {
      logger.error('Error deleting notification:', error);
      throw error;
    }
  }

  /**
   * Delete all user notifications
   * @param userId User ID
   */
  public async deleteAllUserNotifications(userId: string): Promise<{ count: number }> {
    try {
      const result = await this.prisma.notification.deleteMany({
        where: { userId: userId },
      });

      return { count: result.count };
    } catch (error) {
      logger.error('Error deleting all user notifications:', error);
      throw error;
    }
  }

  /**
   * Get unread notification count for user
   * @param userId User ID
   */
  public async getUnreadNotificationCount(userId: string): Promise<number> {
    try {
      const count = await this.prisma.notification.count({
        where: {
          userId: userId,
          isRead: false,
        },
      });

      return count;
    } catch (error) {
      logger.error('Error getting unread notification count:', error);
      throw error;
    }
  }

  /**
   * Get all notifications (admin only)
   * @param page Page number
   * @param limit Items per page
   * @param filters Filters to apply
   */
  public async getAllNotifications(
    page: number = 1,
    limit: number = 10,
    filters: any = {}
  ): Promise<{
    notifications: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause from filters
      const where: Prisma.NotificationWhereInput = {};

      if (filters.userId) {
        where.userId = filters.userId;
      }

      if (filters.type) {
        where.type = filters.type as NotificationType;
      }

      if (filters.isRead !== undefined) {
        where.isRead = filters.isRead === 'true';
      }

      if (filters.relatedEntityType) {
        where.relatedEntityType = filters.relatedEntityType;
      }

      if (filters.relatedEntityId) {
        where.relatedEntityId = filters.relatedEntityId;
      }

      const [notifications, total] = await Promise.all([
        this.prisma.notification.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        }),
        this.prisma.notification.count({ where }),
      ]);

      return {
        notifications,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Error getting all notifications:', error);
      throw error;
    }
  }

  /**
   * Create system notification (admin only)
   * @param notificationData Notification data
   */
  public async createSystemNotification(notificationData: any): Promise<Notification[]> {
    try {
      // Get all active users
      const users = await this.prisma.user.findMany({
        where: { status: 'ACTIVE' },
        select: { id: true },
      });

      if (users.length === 0) {
        throw new ApiError('No active users found', 400);
      }

      // Create notifications for all users
      return await this.createBulkNotifications(notificationData, users.map(u => u.id));
    } catch (error) {
      logger.error('Error creating system notification:', error);
      throw error;
    }
  }

  /**
   * Create notification for property-related events
   * @param eventType Event type
   * @param propertyId Property ID
   * @param additionalData Additional data for the notification
   */
  public async createPropertyNotification(
    eventType: string,
    propertyId: string,
    additionalData: any = {}
  ): Promise<void> {
    try {
      // Get property with landlord
      const property = await this.prisma.property.findUnique({
        where: { id: propertyId },
        include: {
          landlord: {
            select: {
              id: true,
              email: true,
              emailNotificationPreferences: true,
            },
          },
        },
      });

      if (!property) {
        throw new ApiError('Property not found', 404);
      }

      // Create notification for landlord
      await this.createNotification({
        userId: property.landlord.id,
        title: `Property ${eventType}`,
        message: `Your property "${property.title}" has been ${eventType.toLowerCase()}.`,
        type: 'INFO',
        relatedEntityType: 'PROPERTY',
        relatedEntityId: propertyId,
        ...additionalData,
      });
    } catch (error) {
      logger.error('Error creating property notification:', error);
      throw error;
    }
  }

  /**
   * Create notification for booking-related events
   * @param eventType Event type
   * @param bookingId Booking ID
   * @param additionalData Additional data for the notification
   */
  public async createBookingNotification(
    eventType: string,
    bookingId: string,
    additionalData: any = {}
  ): Promise<void> {
    try {
      // Get booking with tenant and property
      const booking = await this.prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
          tenant: {
            select: {
              id: true,
              email: true,
              emailNotificationPreferences: true,
            },
          },
          property: {
            select: {
              id: true,
              title: true,
              landlord: {
                select: {
                  id: true,
                  email: true,
                  emailNotificationPreferences: true,
                },
              },
            },
          },
        },
      });

      if (!booking) {
        throw new ApiError('Booking not found', 404);
      }

      // Create notifications for both tenant and landlord
      const notifications = [];

      // Tenant notification
      notifications.push(
        this.createNotification({
          userId: booking.tenant.id,
          title: `Booking ${eventType}`,
          message: `Your booking for "${booking.property.title}" has been ${eventType.toLowerCase()}.`,
          type: 'INFO',
          relatedEntityType: 'BOOKING',
          relatedEntityId: bookingId,
          ...additionalData,
        })
      );

      // Landlord notification
      notifications.push(
        this.createNotification({
          userId: booking.property.landlord.id,
          title: `Booking ${eventType}`,
          message: `A booking for "${booking.property.title}" has been ${eventType.toLowerCase()}.`,
          type: 'INFO',
          relatedEntityType: 'BOOKING',
          relatedEntityId: bookingId,
          ...additionalData,
        })
      );

      await Promise.all(notifications);
    } catch (error) {
      logger.error('Error creating booking notification:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const notificationService = new NotificationService();
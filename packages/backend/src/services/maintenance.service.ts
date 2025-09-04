import { PrismaClient, MaintenanceRequest, MaintenanceRequestStatus, Prisma } from '@prisma/client';
import { db } from './database.service';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';
import { notificationService } from './notification.service';

/**
 * Maintenance Service
 * 
 * This service handles maintenance-related operations including maintenance request creation,
 * retrieval, updates, and status management.
 */
export class MaintenanceService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = db.getClient();
  }

  /**
   * Create a new maintenance request
   * @param maintenanceData Maintenance request data
   * @param userId User ID
   */
  public async createMaintenanceRequest(maintenanceData: any, userId: string): Promise<MaintenanceRequest> {
    try {
      // Check if user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new ApiError('User not found', 404);
      }

      // Check if property exists
      const property = await this.prisma.property.findUnique({
        where: { id: maintenanceData.propertyId },
        include: {
          landlord: {
            select: {
              id: true,
              email: true,
            },
          },
        },
      });

      if (!property) {
        throw new ApiError('Property not found', 404);
      }

      // Check if user is authorized to create maintenance request for this property
      const isTenant = await this.checkIfUserIsTenant(userId, maintenanceData.propertyId);
      const isLandlord = property.landlordId === userId;
      const isAdmin = user.role === 'ADMIN';

      if (!isTenant && !isLandlord && !isAdmin) {
        throw new ApiError('You are not authorized to create a maintenance request for this property', 403);
      }

      // Create maintenance request
      const maintenanceRequest = await this.prisma.maintenanceRequest.create({
        data: {
          propertyId: maintenanceData.propertyId,
          userId: userId,
          title: maintenanceData.title,
          description: maintenanceData.description,
          priority: maintenanceData.priority || 'MEDIUM',
          category: maintenanceData.category || 'OTHER',
          availableDates: maintenanceData.availableDates || [],
          images: maintenanceData.images || [],
          status: 'PENDING',
        },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              landlord: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      // Notify landlord about the maintenance request
      if (isTenant && property.landlordId !== userId) {
        try {
          await notificationService.createNotification({
            userId: property.landlordId,
            title: 'New Maintenance Request',
            message: `A new maintenance request has been submitted for your property "${property.title}".`,
            type: 'INFO',
            relatedEntityType: 'MAINTENANCE',
            relatedEntityId: maintenanceRequest.id,
            link: `/maintenance/${maintenanceRequest.id}`,
          });
        } catch (notificationError) {
          logger.error('Failed to send maintenance notification:', notificationError);
          // Don't fail the maintenance request creation if notification fails
        }
      }

      return maintenanceRequest;
    } catch (error) {
      logger.error('Error creating maintenance request:', error);
      throw error;
    }
  }

  /**
   * Get maintenance request by ID
   * @param requestId Maintenance request ID
   * @param userId User ID (for authorization)
   */
  public async getMaintenanceRequestById(requestId: string, userId: string): Promise<MaintenanceRequest> {
    try {
      const maintenanceRequest = await this.prisma.maintenanceRequest.findUnique({
        where: { id: requestId },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              landlordId: true,
            },
          },
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          assignedTo: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      if (!maintenanceRequest) {
        throw new ApiError('Maintenance request not found', 404);
      }

      // Check if user is authorized to view this maintenance request
      const isTenant = maintenanceRequest.userId === userId;
      const isLandlord = maintenanceRequest.property.landlordId === userId;
      const isAssigned = maintenanceRequest.assignedToId === userId;
      const isAdmin = await this.checkIfUserIsAdmin(userId);

      if (!isTenant && !isLandlord && !isAssigned && !isAdmin) {
        throw new ApiError('You are not authorized to view this maintenance request', 403);
      }

      return maintenanceRequest;
    } catch (error) {
      logger.error('Error getting maintenance request by ID:', error);
      throw error;
    }
  }

  /**
   * Get user maintenance requests
   * @param userId User ID
   * @param page Page number
   * @param limit Items per page
   * @param filters Filters to apply
   */
  public async getUserMaintenanceRequests(
    userId: string,
    page: number = 1,
    limit: number = 10,
    filters: any = {}
  ): Promise<{
    maintenanceRequests: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause from filters
      const where: Prisma.MaintenanceRequestWhereInput = {
        OR: [
          { userId: userId },
          { assignedToId: userId },
        ],
      };

      if (filters.status) {
        where.status = filters.status as MaintenanceRequestStatus;
      }

      if (filters.priority) {
        where.priority = filters.priority;
      }

      if (filters.category) {
        where.category = filters.category;
      }

      if (filters.propertyId) {
        where.propertyId = filters.propertyId;
      }

      const [maintenanceRequests, total] = await Promise.all([
        this.prisma.maintenanceRequest.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            property: {
              select: {
                id: true,
                title: true,
                images: {
                  where: { isPrimary: true },
                  take: 1,
                },
              },
            },
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
            assignedTo: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        }),
        this.prisma.maintenanceRequest.count({ where }),
      ]);

      return {
        maintenanceRequests,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Error getting user maintenance requests:', error);
      throw error;
    }
  }

  /**
   * Get property maintenance requests
   * @param propertyId Property ID
   * @param userId User ID (for authorization)
   * @param page Page number
   * @param limit Items per page
   */
  public async getPropertyMaintenanceRequests(
    propertyId: string,
    userId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{
    maintenanceRequests: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      // Check if property exists and user is authorized
      const property = await this.prisma.property.findUnique({
        where: { id: propertyId },
      });

      if (!property) {
        throw new ApiError('Property not found', 404);
      }

      const isLandlord = property.landlordId === userId;
      const isAdmin = await this.checkIfUserIsAdmin(userId);

      if (!isLandlord && !isAdmin) {
        throw new ApiError('You are not authorized to view maintenance requests for this property', 403);
      }

      const skip = (page - 1) * limit;

      const [maintenanceRequests, total] = await Promise.all([
        this.prisma.maintenanceRequest.findMany({
          where: { propertyId: propertyId },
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
            assignedTo: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        }),
        this.prisma.maintenanceRequest.count({
          where: { propertyId: propertyId },
        }),
      ]);

      return {
        maintenanceRequests,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Error getting property maintenance requests:', error);
      throw error;
    }
  }

  /**
   * Update maintenance request
   * @param requestId Maintenance request ID
   * @param updateData Update data
   * @param userId User ID (for authorization)
   */
  public async updateMaintenanceRequest(
    requestId: string,
    updateData: any,
    userId: string
  ): Promise<MaintenanceRequest> {
    try {
      // Check if maintenance request exists
      const maintenanceRequest = await this.prisma.maintenanceRequest.findUnique({
        where: { id: requestId },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              landlordId: true,
            },
          },
        },
      });

      if (!maintenanceRequest) {
        throw new ApiError('Maintenance request not found', 404);
      }

      // Check if user is authorized to update this maintenance request
      const isTenant = maintenanceRequest.userId === userId;
      const isLandlord = maintenanceRequest.property.landlordId === userId;
      const isAssigned = maintenanceRequest.assignedToId === userId;
      const isAdmin = await this.checkIfUserIsAdmin(userId);

      if (!isTenant && !isLandlord && !isAssigned && !isAdmin) {
        throw new ApiError('You are not authorized to update this maintenance request', 403);
      }

      // Update maintenance request
      const updatedRequest = await this.prisma.maintenanceRequest.update({
        where: { id: requestId },
        data: {
          title: updateData.title,
          description: updateData.description,
          priority: updateData.priority,
          category: updateData.category,
          availableDates: updateData.availableDates,
          images: updateData.images,
        },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              landlord: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          assignedTo: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      return updatedRequest;
    } catch (error) {
      logger.error('Error updating maintenance request:', error);
      throw error;
    }
  }

  /**
   * Update maintenance request status
   * @param requestId Maintenance request ID
   * @param statusData Status update data
   * @param userId User ID (for authorization)
   */
  public async updateMaintenanceRequestStatus(
    requestId: string,
    statusData: any,
    userId: string
  ): Promise<MaintenanceRequest> {
    try {
      // Check if maintenance request exists
      const maintenanceRequest = await this.prisma.maintenanceRequest.findUnique({
        where: { id: requestId },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              landlordId: true,
            },
          },
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      if (!maintenanceRequest) {
        throw new ApiError('Maintenance request not found', 404);
      }

      // Check if user is authorized to update status
      const isLandlord = maintenanceRequest.property.landlordId === userId;
      const isAssigned = maintenanceRequest.assignedToId === userId;
      const isAdmin = await this.checkIfUserIsAdmin(userId);

      if (!isLandlord && !isAssigned && !isAdmin) {
        throw new ApiError('You are not authorized to update the status of this maintenance request', 403);
      }

      // Update maintenance request status
      const updatedRequest = await this.prisma.maintenanceRequest.update({
        where: { id: requestId },
        data: {
          status: statusData.status as MaintenanceRequestStatus,
          scheduledDate: statusData.scheduledDate ? new Date(statusData.scheduledDate) : undefined,
          assignedToId: statusData.assignedTo,
          notes: statusData.notes,
          statusUpdatedAt: new Date(),
          statusUpdatedBy: userId,
        },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              landlord: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          assignedTo: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      // Notify tenant about status update
      try {
        await notificationService.createNotification({
          userId: maintenanceRequest.userId,
          title: 'Maintenance Request Update',
          message: `Your maintenance request "${maintenanceRequest.title}" status has been updated to ${statusData.status}.`,
          type: 'INFO',
          relatedEntityType: 'MAINTENANCE',
          relatedEntityId: requestId,
          link: `/maintenance/${requestId}`,
        });
      } catch (notificationError) {
        logger.error('Failed to send status update notification:', notificationError);
        // Don't fail the status update if notification fails
      }

      return updatedRequest;
    } catch (error) {
      logger.error('Error updating maintenance request status:', error);
      throw error;
    }
  }

  /**
   * Delete maintenance request
   * @param requestId Maintenance request ID
   * @param userId User ID (for authorization)
   */
  public async deleteMaintenanceRequest(requestId: string, userId: string): Promise<void> {
    try {
      // Check if maintenance request exists
      const maintenanceRequest = await this.prisma.maintenanceRequest.findUnique({
        where: { id: requestId },
        include: {
          property: {
            select: {
              landlordId: true,
            },
          },
        },
      });

      if (!maintenanceRequest) {
        throw new ApiError('Maintenance request not found', 404);
      }

      // Check if user is authorized to delete this maintenance request
      const isTenant = maintenanceRequest.userId === userId;
      const isLandlord = maintenanceRequest.property.landlordId === userId;
      const isAdmin = await this.checkIfUserIsAdmin(userId);

      if (!isTenant && !isLandlord && !isAdmin) {
        throw new ApiError('You are not authorized to delete this maintenance request', 403);
      }

      // Delete maintenance request
      await this.prisma.maintenanceRequest.delete({
        where: { id: requestId },
      });
    } catch (error) {
      logger.error('Error deleting maintenance request:', error);
      throw error;
    }
  }

  /**
   * Get all maintenance requests (admin only)
   * @param page Page number
   * @param limit Items per page
   * @param filters Filters to apply
   */
  public async getAllMaintenanceRequests(
    page: number = 1,
    limit: number = 10,
    filters: any = {}
  ): Promise<{
    maintenanceRequests: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause from filters
      const where: Prisma.MaintenanceRequestWhereInput = {};

      if (filters.status) {
        where.status = filters.status as MaintenanceRequestStatus;
      }

      if (filters.priority) {
        where.priority = filters.priority;
      }

      if (filters.category) {
        where.category = filters.category;
      }

      if (filters.propertyId) {
        where.propertyId = filters.propertyId;
      }

      if (filters.userId) {
        where.userId = filters.userId;
      }

      if (filters.assignedTo) {
        where.assignedToId = filters.assignedTo;
      }

      const [maintenanceRequests, total] = await Promise.all([
        this.prisma.maintenanceRequest.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            property: {
              select: {
                id: true,
                title: true,
                landlord: {
                  select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    email: true,
                  },
                },
              },
            },
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
            assignedTo: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        }),
        this.prisma.maintenanceRequest.count({ where }),
      ]);

      return {
        maintenanceRequests,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Error getting all maintenance requests:', error);
      throw error;
    }
  }

  /**
   * Check if user is a tenant of the property
   * @param userId User ID
   * @param propertyId Property ID
   */
  private async checkIfUserIsTenant(userId: string, propertyId: string): Promise<boolean> {
    const booking = await this.prisma.booking.findFirst({
      where: {
        tenantId: userId,
        propertyId: propertyId,
        status: { in: ['ACTIVE', 'CONFIRMED', 'CHECKED_IN'] },
      },
    });

    return !!booking;
  }

  /**
   * Check if user is an admin
   * @param userId User ID
   */
  private async checkIfUserIsAdmin(userId: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    return user?.role === 'ADMIN';
  }
}

// Export singleton instance
export const maintenanceService = new MaintenanceService();
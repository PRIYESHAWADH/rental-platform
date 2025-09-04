import { PrismaClient, Booking, BookingStatus, Prisma } from '@prisma/client';
import { db } from './database.service';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';
import { notificationService } from './notification.service';

/**
 * Booking Service
 * 
 * This service handles booking-related operations including booking creation,
 * retrieval, updates, and status management.
 */
export class BookingService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = db.getClient();
  }

  /**
   * Create a new booking
   * @param bookingData Booking data
   * @param tenantId Tenant user ID
   */
  public async createBooking(bookingData: any, tenantId: string): Promise<Booking> {
    try {
      // Check if tenant exists
      const tenant = await this.prisma.user.findUnique({
        where: { id: tenantId },
      });

      if (!tenant) {
        throw new ApiError('Tenant not found', 404);
      }

      if (tenant.role !== 'TENANT') {
        throw new ApiError('User is not a tenant', 400);
      }

      // Check if property exists and is available
      const property = await this.prisma.property.findUnique({
        where: { id: bookingData.propertyId },
        include: {
          landlord: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      if (!property) {
        throw new ApiError('Property not found', 404);
      }

      if (property.status !== 'AVAILABLE') {
        throw new ApiError('Property is not available for booking', 400);
      }

      // Check if property is available for the requested dates
      const isAvailable = await this.checkPropertyAvailability(
        bookingData.propertyId,
        new Date(bookingData.startDate),
        new Date(bookingData.endDate)
      );

      if (!isAvailable) {
        throw new ApiError('Property is not available for the requested dates', 400);
      }

      // Calculate total amount
      const startDate = new Date(bookingData.startDate);
      const endDate = new Date(bookingData.endDate);
      const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      const totalAmount = property.pricePerDay * daysDiff;

      // Create booking
      const booking = await this.prisma.booking.create({
        data: {
          propertyId: bookingData.propertyId,
          tenantId: tenantId,
          startDate: startDate,
          endDate: endDate,
          totalAmount: totalAmount,
          status: 'PENDING',
          specialRequests: bookingData.specialRequests,
          numberOfGuests: bookingData.numberOfGuests || 1,
        },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              pricePerDay: true,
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
          tenant: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      // Notify landlord about new booking request
      try {
        await notificationService.createNotification({
          userId: property.landlord.id,
          title: 'New Booking Request',
          message: `A new booking request has been submitted for your property "${property.title}" by ${tenant.firstName} ${tenant.lastName}.`,
          type: 'INFO',
          relatedEntityType: 'BOOKING',
          relatedEntityId: booking.id,
          link: `/bookings/${booking.id}`,
        });
      } catch (notificationError) {
        logger.error('Failed to send booking notification to landlord:', notificationError);
        // Don't fail the booking creation if notification fails
      }

      return booking;
    } catch (error) {
      logger.error('Error creating booking:', error);
      throw error;
    }
  }

  /**
   * Get booking by ID
   * @param bookingId Booking ID
   * @param userId User ID (for authorization)
   */
  public async getBookingById(bookingId: string, userId: string): Promise<Booking> {
    try {
      const booking = await this.prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              description: true,
              pricePerDay: true,
              images: {
                where: { isPrimary: true },
                take: 1,
              },
              landlord: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                  phone: true,
                },
              },
            },
          },
          tenant: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
            },
          },
          payments: {
            where: { status: 'COMPLETED' },
            orderBy: { createdAt: 'desc' },
          },
        },
      });

      if (!booking) {
        throw new ApiError('Booking not found', 404);
      }

      // Check if user is authorized to view this booking
      const isTenant = booking.tenantId === userId;
      const isLandlord = booking.property.landlord.id === userId;
      const isAdmin = await this.checkIfUserIsAdmin(userId);

      if (!isTenant && !isLandlord && !isAdmin) {
        throw new ApiError('You are not authorized to view this booking', 403);
      }

      return booking;
    } catch (error) {
      logger.error('Error getting booking by ID:', error);
      throw error;
    }
  }

  /**
   * Get user bookings
   * @param userId User ID
   * @param userRole User role
   * @param page Page number
   * @param limit Items per page
   * @param filters Filters to apply
   */
  public async getUserBookings(
    userId: string,
    userRole: string,
    page: number = 1,
    limit: number = 10,
    filters: any = {}
  ): Promise<{
    bookings: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause based on user role
      let where: Prisma.BookingWhereInput = {};

      if (userRole === 'TENANT') {
        where.tenantId = userId;
      } else if (userRole === 'LANDLORD') {
        where.property = { landlordId: userId };
      } else if (userRole === 'ADMIN') {
        // Admins can see all bookings
        where = {};
      } else {
        throw new ApiError('Invalid user role', 400);
      }

      // Apply additional filters
      if (filters.status) {
        where.status = filters.status as BookingStatus;
      }

      if (filters.propertyId) {
        where.propertyId = filters.propertyId;
      }

      if (filters.startDate) {
        where.startDate = { gte: new Date(filters.startDate) };
      }

      if (filters.endDate) {
        where.endDate = { lte: new Date(filters.endDate) };
      }

      const [bookings, total] = await Promise.all([
        this.prisma.booking.findMany({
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
            tenant: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
            payments: {
              where: { status: 'COMPLETED' },
              take: 1,
            },
          },
        }),
        this.prisma.booking.count({ where }),
      ]);

      return {
        bookings,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Error getting user bookings:', error);
      throw error;
    }
  }

  /**
   * Update booking status
   * @param bookingId Booking ID
   * @param statusData Status update data
   * @param userId User ID (for authorization)
   */
  public async updateBookingStatus(
    bookingId: string,
    statusData: any,
    userId: string
  ): Promise<Booking> {
    try {
      // Check if booking exists
      const booking = await this.prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              landlordId: true,
            },
          },
          tenant: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      if (!booking) {
        throw new ApiError('Booking not found', 404);
      }

      // Check if user is authorized to update this booking
      const isLandlord = booking.property.landlordId === userId;
      const isAdmin = await this.checkIfUserIsAdmin(userId);

      if (!isLandlord && !isAdmin) {
        throw new ApiError('You are not authorized to update this booking', 403);
      }

      // Validate status transition
      const validTransitions: Record<BookingStatus, BookingStatus[]> = {
        PENDING: ['CONFIRMED', 'REJECTED', 'CANCELLED'],
        CONFIRMED: ['ACTIVE', 'CANCELLED'],
        ACTIVE: ['COMPLETED', 'CANCELLED'],
        COMPLETED: [],
        CANCELLED: [],
        REJECTED: [],
      };

      if (
        statusData.status &&
        !validTransitions[booking.status].includes(statusData.status)
      ) {
        throw new ApiError(
          `Cannot transition from ${booking.status} to ${statusData.status}`
        );
      }

      // Update booking status
      const updatedBooking = await this.prisma.booking.update({
        where: { id: bookingId },
        data: {
          status: statusData.status as BookingStatus,
          statusUpdatedAt: new Date(),
          statusUpdatedBy: userId,
          notes: statusData.notes,
          ...(statusData.status === 'CONFIRMED' && { confirmedAt: new Date() }),
          ...(statusData.status === 'ACTIVE' && { checkedInAt: new Date() }),
          ...(statusData.status === 'COMPLETED' && { checkedOutAt: new Date() }),
          ...(statusData.status === 'CANCELLED' && { cancelledAt: new Date() }),
          ...(statusData.status === 'REJECTED' && { rejectedAt: new Date() }),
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
          tenant: {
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
          userId: booking.tenant.id,
          title: `Booking ${statusData.status}`,
          message: `Your booking for "${booking.property.title}" has been ${statusData.status.toLowerCase()}.`,
          type: 'INFO',
          relatedEntityType: 'BOOKING',
          relatedEntityId: booking.id,
          link: `/bookings/${booking.id}`,
        });
      } catch (notificationError) {
        logger.error('Failed to send status update notification to tenant:', notificationError);
        // Don't fail the status update if notification fails
      }

      return updatedBooking;
    } catch (error) {
      logger.error('Error updating booking status:', error);
      throw error;
    }
  }

  /**
   * Cancel booking
   * @param bookingId Booking ID
   * @param userId User ID (for authorization)
   * @param cancellationReason Cancellation reason
   */
  public async cancelBooking(
    bookingId: string,
    userId: string,
    cancellationReason: string
  ): Promise<Booking> {
    try {
      // Check if booking exists
      const booking = await this.prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
          property: {
            select: {
              id: true,
              title: true,
              landlordId: true,
            },
          },
          tenant: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      if (!booking) {
        throw new ApiError('Booking not found', 404);
      }

      // Check if user is authorized to cancel this booking
      const isTenant = booking.tenantId === userId;
      const isLandlord = booking.property.landlordId === userId;
      const isAdmin = await this.checkIfUserIsAdmin(userId);

      if (!isTenant && !isLandlord && !isAdmin) {
        throw new ApiError('You are not authorized to cancel this booking', 403);
      }

      // Check if booking can be cancelled
      if (!['PENDING', 'CONFIRMED'].includes(booking.status)) {
        throw new ApiError(`Cannot cancel booking in ${booking.status} status`, 400);
      }

      // Update booking status
      const updatedBooking = await this.prisma.booking.update({
        where: { id: bookingId },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
          cancelledBy: userId,
          cancellationReason: cancellationReason,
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
          tenant: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      // Notify the other party about cancellation
      try {
        if (isTenant) {
          // Notify landlord
          await notificationService.createNotification({
            userId: booking.property.landlordId,
            title: 'Booking Cancelled',
            message: `The booking for "${booking.property.title}" has been cancelled by the tenant. Reason: ${cancellationReason}`,
            type: 'INFO',
            relatedEntityType: 'BOOKING',
            relatedEntityId: booking.id,
            link: `/bookings/${booking.id}`,
          });
        } else {
          // Notify tenant
          await notificationService.createNotification({
            userId: booking.tenant.id,
            title: 'Booking Cancelled',
            message: `Your booking for "${booking.property.title}" has been cancelled by the landlord. Reason: ${cancellationReason}`,
            type: 'INFO',
            relatedEntityType: 'BOOKING',
            relatedEntityId: booking.id,
            link: `/bookings/${booking.id}`,
          });
        }
      } catch (notificationError) {
        logger.error('Failed to send cancellation notification:', notificationError);
        // Don't fail the cancellation if notification fails
      }

      return updatedBooking;
    } catch (error) {
      logger.error('Error cancelling booking:', error);
      throw error;
    }
  }

  /**
   * Get all bookings (admin only)
   * @param page Page number
   * @param limit Items per page
   * @param filters Filters to apply
   */
  public async getAllBookings(
    page: number = 1,
    limit: number = 10,
    filters: any = {}
  ): Promise<{
    bookings: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause from filters
      const where: Prisma.BookingWhereInput = {};

      if (filters.status) {
        where.status = filters.status as BookingStatus;
      }

      if (filters.propertyId) {
        where.propertyId = filters.propertyId;
      }

      if (filters.tenantId) {
        where.tenantId = filters.tenantId;
      }

      if (filters.landlordId) {
        where.property = { landlordId: filters.landlordId };
      }

      if (filters.startDate) {
        where.startDate = { gte: new Date(filters.startDate) };
      }

      if (filters.endDate) {
        where.endDate = { lte: new Date(filters.endDate) };
      }

      const [bookings, total] = await Promise.all([
        this.prisma.booking.findMany({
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
            tenant: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
            payments: {
              where: { status: 'COMPLETED' },
              take: 1,
            },
          },
        }),
        this.prisma.booking.count({ where }),
      ]);

      return {
        bookings,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Error getting all bookings:', error);
      throw error;
    }
  }

  /**
   * Get booking statistics
   * @param userId User ID (optional, for user-specific stats)
   */
  public async getBookingStatistics(userId?: string): Promise<any> {
    try {
      const where: Prisma.BookingWhereInput = {};

      if (userId) {
        where.OR = [
          { tenantId: userId },
          { property: { landlordId: userId } },
        ];
      }

      const [totalBookings, pendingBookings, confirmedBookings, activeBookings, completedBookings, cancelledBookings] = await Promise.all([
        this.prisma.booking.count({ where }),
        this.prisma.booking.count({ where: { ...where, status: 'PENDING' } }),
        this.prisma.booking.count({ where: { ...where, status: 'CONFIRMED' } }),
        this.prisma.booking.count({ where: { ...where, status: 'ACTIVE' } }),
        this.prisma.booking.count({ where: { ...where, status: 'COMPLETED' } }),
        this.prisma.booking.count({ where: { ...where, status: 'CANCELLED' } }),
      ]);

      return {
        totalBookings,
        pendingBookings,
        confirmedBookings,
        activeBookings,
        completedBookings,
        cancelledBookings,
        completionRate: totalBookings > 0 ? (completedBookings / totalBookings) * 100 : 0,
        cancellationRate: totalBookings > 0 ? (cancelledBookings / totalBookings) * 100 : 0,
      };
    } catch (error) {
      logger.error('Error getting booking statistics:', error);
      throw error;
    }
  }

  /**
   * Check if property is available for the given dates
   * @param propertyId Property ID
   * @param startDate Start date
   * @param endDate End date
   */
  private async checkPropertyAvailability(
    propertyId: string,
    startDate: Date,
    endDate: Date
  ): Promise<boolean> {
    // Check for overlapping bookings
    const overlappingBookings = await this.prisma.booking.findFirst({
      where: {
        propertyId: propertyId,
        status: { in: ['PENDING', 'CONFIRMED', 'ACTIVE'] },
        OR: [
          {
            startDate: { lte: endDate },
            endDate: { gte: startDate },
          },
        ],
      },
    });

    return !overlappingBookings;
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
export const bookingService = new BookingService();
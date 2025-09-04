import { Request, Response, NextFunction } from 'express';
import { BookingService } from '../services/booking.service';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';
import { validateData, bookingSchemas } from '../utils/validation';
import { cacheService } from '../utils/cache';
import { cacheUtils } from '../utils/cache';

/**
 * Booking Controller
 * 
 * Handles all booking-related HTTP requests including:
 * - Create, read, update, delete bookings
 * - Booking status management
 * - Booking statistics and reports
 */
export class BookingController {
  private bookingService: BookingService;

  constructor() {
    this.bookingService = new BookingService();
  }

  /**
   * Create a new booking
   */
  public createBooking = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(bookingSchemas.create, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const bookingData = validation.data;
      const booking = await this.bookingService.createBooking(bookingData, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.BOOKING);

      logger.info('Booking created successfully', { bookingId: booking.id, userId });
      
      res.status(201).json({
        success: true,
        message: 'Booking created successfully',
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get booking by ID
   */
  public getBookingById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const booking = await this.bookingService.getBookingById(id, userId);

      if (!booking) {
        throw new ApiError('Booking not found', 404);
      }

      res.status(200).json({
        success: true,
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user bookings
   */
  public getUserBookings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, status } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        status: status as string,
      };

      const bookings = await this.bookingService.getUserBookings(userId, filters);

      res.status(200).json({
        success: true,
        data: bookings,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: bookings.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update booking status
   */
  public updateBookingStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { status, reason } = req.body;
      
      if (!status) {
        throw new ApiError('Status is required', 400);
      }

      const booking = await this.bookingService.updateBookingStatus(id, status, userId, reason);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.BOOKING);

      logger.info('Booking status updated', { bookingId: id, status, userId });
      
      res.status(200).json({
        success: true,
        message: 'Booking status updated successfully',
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Cancel booking
   */
  public cancelBooking = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { reason } = req.body;
      
      await this.bookingService.cancelBooking(id, userId, reason);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.BOOKING);

      logger.info('Booking cancelled', { bookingId: id, userId, reason });
      
      res.status(200).json({
        success: true,
        message: 'Booking cancelled successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all bookings (admin only)
   */
  public getAllBookings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, status, propertyId, userId: filterUserId } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        status: status as string,
        propertyId: propertyId as string,
        userId: filterUserId as string,
      };

      const bookings = await this.bookingService.getAllBookings(filters, userId);

      res.status(200).json({
        success: true,
        data: bookings,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: bookings.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get property bookings
   */
  public getPropertyBookings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { propertyId } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, status } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        status: status as string,
      };

      const bookings = await this.bookingService.getPropertyBookings(propertyId, filters, userId);

      res.status(200).json({
        success: true,
        data: bookings,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: bookings.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get booking statistics
   */
  public getBookingStatistics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { startDate, endDate, groupBy = 'month' } = req.query;
      
      const filters = {
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        groupBy: groupBy as string,
      };

      const stats = await this.bookingService.getBookingStatistics(filters, userId);

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Check property availability
   */
  public checkPropertyAvailability = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { propertyId } = req.params;
      const { startDate, endDate } = req.query;
      
      if (!startDate || !endDate) {
        throw new ApiError('Start date and end date are required', 400);
      }

      const availability = await this.bookingService.checkPropertyAvailability(
        propertyId,
        new Date(startDate as string),
        new Date(endDate as string)
      );

      res.status(200).json({
        success: true,
        data: availability,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get upcoming bookings
   */
  public getUpcomingBookings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { limit = 10 } = req.query;
      
      const bookings = await this.bookingService.getUpcomingBookings(userId, parseInt(limit as string));

      res.status(200).json({
        success: true,
        data: bookings,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get past bookings
   */
  public getPastBookings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20 } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
      };

      const bookings = await this.bookingService.getPastBookings(userId, filters);

      res.status(200).json({
        success: true,
        data: bookings,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: bookings.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Extend booking
   */
  public extendBooking = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { newEndDate, reason } = req.body;
      
      if (!newEndDate) {
        throw new ApiError('New end date is required', 400);
      }

      const booking = await this.bookingService.extendBooking(
        id,
        new Date(newEndDate),
        userId,
        reason
      );

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.BOOKING);

      logger.info('Booking extended', { bookingId: id, newEndDate, userId });
      
      res.status(200).json({
        success: true,
        message: 'Booking extended successfully',
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get booking calendar
   */
  public getBookingCalendar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { propertyId } = req.params;
      const { year, month } = req.query;
      
      if (!year || !month) {
        throw new ApiError('Year and month are required', 400);
      }

      const calendar = await this.bookingService.getBookingCalendar(
        propertyId,
        parseInt(year as string),
        parseInt(month as string)
      );

      res.status(200).json({
        success: true,
        data: calendar,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Request early checkout
   */
  public requestEarlyCheckout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { newEndDate, reason } = req.body;
      
      if (!newEndDate) {
        throw new ApiError('New end date is required', 400);
      }

      const request = await this.bookingService.requestEarlyCheckout(
        id,
        new Date(newEndDate),
        userId,
        reason
      );

      logger.info('Early checkout requested', { bookingId: id, newEndDate, userId });
      
      res.status(200).json({
        success: true,
        message: 'Early checkout request submitted successfully',
        data: request,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get booking history
   */
  public getBookingHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, type = 'all' } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        type: type as string,
      };

      const history = await this.bookingService.getBookingHistory(userId, filters);

      res.status(200).json({
        success: true,
        data: history,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: history.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new BookingController();
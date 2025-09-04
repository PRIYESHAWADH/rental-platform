import { Request, Response, NextFunction } from 'express';
import { MaintenanceService } from '../services/maintenance.service';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';
import { validateData, maintenanceSchemas } from '../utils/validation';
import { cacheService } from '../utils/cache';
import { cacheUtils } from '../utils/cache';

/**
 * Maintenance Controller
 * 
 * Handles all maintenance-related HTTP requests including:
 * - Create, read, update maintenance requests
 * - Status management and updates
 * - Maintenance scheduling and tracking
 */
export class MaintenanceController {
  private maintenanceService: MaintenanceService;

  constructor() {
    this.maintenanceService = new MaintenanceService();
  }

  /**
   * Create a new maintenance request
   */
  public createMaintenanceRequest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(maintenanceSchemas.create, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const maintenanceData = validation.data;
      const maintenance = await this.maintenanceService.createMaintenanceRequest(maintenanceData, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.MAINTENANCE);

      logger.info('Maintenance request created successfully', { requestId: maintenance.id, userId });
      
      res.status(201).json({
        success: true,
        message: 'Maintenance request created successfully',
        data: maintenance,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get maintenance request by ID
   */
  public getMaintenanceRequestById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const maintenance = await this.maintenanceService.getMaintenanceRequestById(id, userId);

      if (!maintenance) {
        throw new ApiError('Maintenance request not found', 404);
      }

      res.status(200).json({
        success: true,
        data: maintenance,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user maintenance requests
   */
  public getUserMaintenanceRequests = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, status, priority, category } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        status: status as string,
        priority: priority as string,
        category: category as string,
      };

      const maintenance = await this.maintenanceService.getUserMaintenanceRequests(userId, filters);

      res.status(200).json({
        success: true,
        data: maintenance,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: maintenance.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get property maintenance requests
   */
  public getPropertyMaintenanceRequests = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { propertyId } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, status, priority, category } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        status: status as string,
        priority: priority as string,
        category: category as string,
      };

      const maintenance = await this.maintenanceService.getPropertyMaintenanceRequests(propertyId, filters, userId);

      res.status(200).json({
        success: true,
        data: maintenance,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: maintenance.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update maintenance request
   */
  public updateMaintenanceRequest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(maintenanceSchemas.update, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const updateData = validation.data;
      const maintenance = await this.maintenanceService.updateMaintenanceRequest(id, updateData, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.MAINTENANCE);

      logger.info('Maintenance request updated successfully', { requestId: id, userId });
      
      res.status(200).json({
        success: true,
        message: 'Maintenance request updated successfully',
        data: maintenance,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update maintenance request status
   */
  public updateMaintenanceRequestStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { status, notes } = req.body;
      
      if (!status) {
        throw new ApiError('Status is required', 400);
      }

      const maintenance = await this.maintenanceService.updateMaintenanceRequestStatus(id, status, notes, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.MAINTENANCE);

      logger.info('Maintenance request status updated', { requestId: id, status, userId });
      
      res.status(200).json({
        success: true,
        message: 'Maintenance request status updated successfully',
        data: maintenance,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete maintenance request
   */
  public deleteMaintenanceRequest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      await this.maintenanceService.deleteMaintenanceRequest(id, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.MAINTENANCE);

      logger.info('Maintenance request deleted', { requestId: id, userId });
      
      res.status(200).json({
        success: true,
        message: 'Maintenance request deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all maintenance requests (admin/landlord only)
   */
  public getAllMaintenanceRequests = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, status, priority, category, propertyId, startDate, endDate } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        status: status as string,
        priority: priority as string,
        category: category as string,
        propertyId: propertyId as string,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
      };

      const maintenance = await this.maintenanceService.getAllMaintenanceRequests(filters, userId);

      res.status(200).json({
        success: true,
        data: maintenance,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: maintenance.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get maintenance statistics
   */
  public getMaintenanceStatistics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { startDate, endDate, propertyId } = req.query;
      
      const filters = {
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        propertyId: propertyId as string,
      };

      const stats = await this.maintenanceService.getMaintenanceStatistics(filters, userId);

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Schedule maintenance
   */
  public scheduleMaintenance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { requestId, scheduledDate, assignedTechnician, notes } = req.body;
      
      if (!requestId || !scheduledDate) {
        throw new ApiError('Request ID and scheduled date are required', 400);
      }

      const maintenance = await this.maintenanceService.scheduleMaintenance(requestId, {
        scheduledDate: new Date(scheduledDate),
        assignedTechnician,
        notes,
      }, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.MAINTENANCE);

      logger.info('Maintenance scheduled successfully', { requestId, scheduledDate, userId });
      
      res.status(200).json({
        success: true,
        message: 'Maintenance scheduled successfully',
        data: maintenance,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Complete maintenance
   */
  public completeMaintenance = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { completionNotes, cost, beforePhotos, afterPhotos } = req.body;

      const maintenance = await this.maintenanceService.completeMaintenance(id, {
        completionNotes,
        cost,
        beforePhotos,
        afterPhotos,
      }, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.MAINTENANCE);

      logger.info('Maintenance completed successfully', { requestId: id, userId });
      
      res.status(200).json({
        success: true,
        message: 'Maintenance completed successfully',
        data: maintenance,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Add maintenance comment
   */
  public addMaintenanceComment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { comment, isInternal = false } = req.body;
      
      if (!comment) {
        throw new ApiError('Comment is required', 400);
      }

      const maintenance = await this.maintenanceService.addMaintenanceComment(id, {
        comment,
        isInternal,
        userId,
      });

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.MAINTENANCE);

      logger.info('Maintenance comment added', { requestId: id, userId });
      
      res.status(200).json({
        success: true,
        message: 'Comment added successfully',
        data: maintenance,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get maintenance comments
   */
  public getMaintenanceComments = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const comments = await this.maintenanceService.getMaintenanceComments(id, userId);

      res.status(200).json({
        success: true,
        data: comments,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get maintenance calendar
   */
  public getMaintenanceCalendar = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { startDate, endDate, propertyId } = req.query;
      
      const filters = {
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        propertyId: propertyId as string,
      };

      const calendar = await this.maintenanceService.getMaintenanceCalendar(filters, userId);

      res.status(200).json({
        success: true,
        data: calendar,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get maintenance categories
   */
  public getMaintenanceCategories = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const categories = await this.maintenanceService.getMaintenanceCategories();

      res.status(200).json({
        success: true,
        data: categories,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get maintenance priorities
   */
  public getMaintenancePriorities = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const priorities = await this.maintenanceService.getMaintenancePriorities();

      res.status(200).json({
        success: true,
        data: priorities,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get maintenance statuses
   */
  public getMaintenanceStatuses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const statuses = await this.maintenanceService.getMaintenanceStatuses();

      res.status(200).json({
        success: true,
        data: statuses,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new MaintenanceController();
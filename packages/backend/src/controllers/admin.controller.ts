import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';
import { validateData, adminSchemas } from '../utils/validation';
import { cacheService } from '../utils/cache';
import { cacheUtils } from '../utils/cache';
import { monitoringService } from '../utils/monitoring';

/**
 * Admin Controller
 * 
 * Handles all admin-related HTTP requests including:
 * - System monitoring and health checks
 * - User management and moderation
 * - System configuration and maintenance
 */
export class AdminController {
  /**
   * Get system health status
   */
  public getSystemHealth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const health = await monitoringService.getSystemHealth();

      res.status(200).json({
        success: true,
        data: health,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get system metrics
   */
  public getSystemMetrics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { startDate, endDate, interval = '1h' } = req.query;
      
      const filters = {
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        interval: interval as string,
      };

      const metrics = await monitoringService.getSystemMetrics(filters);

      res.status(200).json({
        success: true,
        data: metrics,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get performance metrics
   */
  public getPerformanceMetrics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { startDate, endDate, operation, endpoint } = req.query;
      
      const filters = {
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        operation: operation as string,
        endpoint: endpoint as string,
      };

      const metrics = await monitoringService.getPerformanceMetrics(filters);

      res.status(200).json({
        success: true,
        data: metrics,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get error logs
   */
  public getErrorLogs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 50, level, startDate, endDate, search } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        level: level as string,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        search: search as string,
      };

      const logs = await monitoringService.getErrorLogs(filters);

      res.status(200).json({
        success: true,
        data: logs,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: logs.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get system alerts
   */
  public getSystemAlerts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, severity, status, startDate, endDate } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        severity: severity as string,
        status: status as string,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
      };

      const alerts = await monitoringService.getSystemAlerts(filters);

      res.status(200).json({
        success: true,
        data: alerts,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: alerts.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Acknowledge system alert
   */
  public acknowledgeAlert = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { notes } = req.body;

      const alert = await monitoringService.acknowledgeAlert(id, userId, notes);

      logger.info('System alert acknowledged', { alertId: id, acknowledgedBy: userId });
      
      res.status(200).json({
        success: true,
        message: 'Alert acknowledged successfully',
        data: alert,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get database statistics
   */
  public getDatabaseStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const stats = await monitoringService.getDatabaseStats();

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get cache statistics
   */
  public getCacheStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const stats = await cacheService.getStats();

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Clear cache
   */
  public clearCache = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { pattern } = req.body;
      
      if (pattern) {
        await cacheService.invalidatePattern(pattern);
        logger.info('Cache cleared by pattern', { pattern, clearedBy: userId });
      } else {
        await cacheService.clearAll();
        logger.info('All cache cleared', { clearedBy: userId });
      }

      res.status(200).json({
        success: true,
        message: 'Cache cleared successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user activity logs
   */
  public getUserActivityLogs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 50, userId: targetUserId, action, startDate, endDate } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        userId: targetUserId as string,
        action: action as string,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
      };

      const logs = await monitoringService.getUserActivityLogs(filters);

      res.status(200).json({
        success: true,
        data: logs,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: logs.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get API usage statistics
   */
  public getApiUsageStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { startDate, endDate, endpoint, method, userId: targetUserId } = req.query;
      
      const filters = {
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        endpoint: endpoint as string,
        method: method as string,
        userId: targetUserId as string,
      };

      const stats = await monitoringService.getApiUsageStats(filters);

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get system configuration
   */
  public getSystemConfiguration = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const config = {
        environment: process.env.NODE_ENV || 'development',
        version: process.env.APP_VERSION || '1.0.0',
        database: {
          host: process.env.DATABASE_URL ? 'configured' : 'not configured',
          type: 'PostgreSQL',
        },
        redis: {
          host: process.env.REDIS_URL ? 'configured' : 'not configured',
        },
        aws: {
          s3: process.env.AWS_S3_BUCKET ? 'configured' : 'not configured',
        },
        email: {
          provider: process.env.EMAIL_PROVIDER || 'nodemailer',
          configured: process.env.SMTP_HOST ? 'configured' : 'not configured',
        },
        security: {
          jwtSecret: process.env.JWT_SECRET ? 'configured' : 'not configured',
          cors: process.env.CORS_ORIGIN || '*',
        },
        limits: {
          maxFileSize: process.env.MAX_FILE_SIZE || '10MB',
          rateLimit: process.env.RATE_LIMIT_WINDOW || '15m',
        },
      };

      res.status(200).json({
        success: true,
        data: config,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update system configuration
   */
  public updateSystemConfiguration = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(adminSchemas.updateSystemConfig, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const config = validation.data;

      // This would typically update environment variables or configuration files
      // For now, we'll just log the attempt
      logger.info('System configuration update attempted', { 
        updatedBy: userId, 
        config,
        note: 'Configuration update not implemented - requires environment variable management'
      });

      res.status(200).json({
        success: true,
        message: 'System configuration update logged (not implemented)',
        data: config,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get maintenance tasks
   */
  public getMaintenanceTasks = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const tasks = [
        {
          id: 'db-backup',
          name: 'Database Backup',
          description: 'Create database backup',
          status: 'pending',
          lastRun: null,
          nextRun: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
          schedule: 'daily',
        },
        {
          id: 'log-cleanup',
          name: 'Log Cleanup',
          description: 'Clean old log files',
          status: 'pending',
          lastRun: null,
          nextRun: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Next week
          schedule: 'weekly',
        },
        {
          id: 'cache-cleanup',
          name: 'Cache Cleanup',
          description: 'Clean expired cache entries',
          status: 'pending',
          lastRun: null,
          nextRun: new Date(Date.now() + 60 * 60 * 1000), // Next hour
          schedule: 'hourly',
        },
      ];

      res.status(200).json({
        success: true,
        data: tasks,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Run maintenance task
   */
  public runMaintenanceTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { taskId } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // This would typically execute the actual maintenance task
      // For now, we'll just log the attempt
      logger.info('Maintenance task execution attempted', { 
        taskId, 
        executedBy: userId,
        note: 'Maintenance task execution not implemented'
      });

      res.status(200).json({
        success: true,
        message: 'Maintenance task execution logged (not implemented)',
        data: { taskId, executedBy: userId, executedAt: new Date() },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get system recommendations
   */
  public getSystemRecommendations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const recommendations = [
        {
          id: 'enable-ssl',
          title: 'Enable SSL/TLS',
          description: 'Configure HTTPS for production environment',
          priority: 'high',
          category: 'security',
          impact: 'High security improvement',
        },
        {
          id: 'setup-monitoring',
          title: 'Setup Advanced Monitoring',
          description: 'Implement APM and error tracking',
          priority: 'medium',
          category: 'monitoring',
          impact: 'Better system visibility',
        },
        {
          id: 'optimize-database',
          title: 'Database Optimization',
          description: 'Add database indexes and optimize queries',
          priority: 'medium',
          category: 'performance',
          impact: 'Improved query performance',
        },
      ];

      res.status(200).json({
        success: true,
        data: recommendations,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get admin dashboard
   */
  public getAdminDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const dashboard = {
        systemHealth: 'healthy',
        activeUsers: 0, // Placeholder
        totalProperties: 0, // Placeholder
        totalBookings: 0, // Placeholder
        totalRevenue: 0, // Placeholder
        recentAlerts: [],
        pendingTasks: [],
        systemMetrics: {
          cpu: 0,
          memory: 0,
          disk: 0,
          uptime: 0,
        },
      };

      res.status(200).json({
        success: true,
        data: dashboard,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new AdminController();

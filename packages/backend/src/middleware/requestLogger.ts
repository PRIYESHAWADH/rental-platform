import { Request, Response, NextFunction } from 'express';
import { monitoringService } from '../utils/monitoring';
import { logger } from '../utils/logger';

/**
 * Request Logger Middleware
 * Records all API requests for monitoring and analytics
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  // Record request in monitoring service
  monitoringService.recordRequest(req.method, req.path, req.ip);
  
  // Log request at debug level
  logger.debug(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    query: req.query,
    timestamp: new Date().toISOString()
  });

  next();
};

export default requestLogger;
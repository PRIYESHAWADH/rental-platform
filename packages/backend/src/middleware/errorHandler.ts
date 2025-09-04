import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';
import { monitoringService } from '../utils/monitoring';

/**
 * Global Error Handler Middleware
 * 
 * This middleware catches all errors and provides consistent error responses
 * with proper logging and monitoring.
 */
export const errorHandler = (
  error: Error | ApiError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let isOperational = false;

  // Handle ApiError instances
  if (error instanceof ApiError) {
    statusCode = error.statusCode;
    message = error.message;
    isOperational = error.isOperational;
  } else {
    // Handle other types of errors
    switch (error.name) {
      case 'ValidationError':
        statusCode = 400;
        message = 'Validation Error';
        break;
      case 'CastError':
        statusCode = 400;
        message = 'Invalid ID format';
        break;
      case 'JsonWebTokenError':
        statusCode = 401;
        message = 'Invalid token';
        break;
      case 'TokenExpiredError':
        statusCode = 401;
        message = 'Token expired';
        break;
      case 'MulterError':
        statusCode = 400;
        message = 'File upload error';
        break;
      case 'PrismaClientKnownRequestError':
        statusCode = 400;
        message = 'Database operation failed';
        break;
      case 'PrismaClientValidationError':
        statusCode = 400;
        message = 'Invalid data provided';
        break;
      case 'PrismaClientInitializationError':
        statusCode = 503;
        message = 'Database connection failed';
        break;
      default:
        statusCode = 500;
        message = 'Internal Server Error';
    }
  }

  // Log the error
  if (statusCode >= 500) {
    logger.error('Server Error:', {
      error: error.message,
      stack: error.stack,
      url: req.url,
      method: req.method,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      timestamp: new Date().toISOString(),
    });
  } else {
    logger.warn('Client Error:', {
      error: error.message,
      url: req.url,
      method: req.method,
      ip: req.ip,
      statusCode,
      timestamp: new Date().toISOString(),
    });
  }

  // Record error metrics
  monitoringService.recordError(statusCode, error.name);

  // Send error response
  res.status(statusCode).json({
    success: false,
    error: {
      message,
      statusCode,
      timestamp: new Date().toISOString(),
      path: req.url,
      method: req.method,
      ...(process.env.NODE_ENV === 'development' && {
        stack: error.stack,
        details: error.message,
      }),
    },
  });
};

/**
 * Async Error Handler Wrapper
 * 
 * Wraps async route handlers to catch errors and pass them to errorHandler
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Not Found Handler
 * 
 * Handles 404 errors for undefined routes
 */
export const notFoundHandler = (req: Request, res: Response, next: NextFunction): void => {
  const error = new ApiError(`Route ${req.originalUrl} not found`, 404);
  next(error);
};

/**
 * Validation Error Handler
 * 
 * Handles validation errors from Zod or other validation libraries
 */
export const validationErrorHandler = (error: any, req: Request, res: Response, next: NextFunction): void => {
  if (error.name === 'ZodError' || error.name === 'ValidationError') {
    const validationError = new ApiError('Validation failed', 400);
    validationError.details = error.errors || error.details;
    next(validationError);
  } else {
    next(error);
  }
};

/**
 * Database Error Handler
 * 
 * Handles database-specific errors
 */
export const databaseErrorHandler = (error: any, req: Request, res: Response, next: NextFunction): void => {
  if (error.code === 'P2002') {
    // Unique constraint violation
    const field = error.meta?.target?.[0] || 'field';
    next(new ApiError(`${field} already exists`, 409));
  } else if (error.code === 'P2025') {
    // Record not found
    next(new ApiError('Record not found', 404));
  } else if (error.code === 'P2003') {
    // Foreign key constraint violation
    next(new ApiError('Referenced record does not exist', 400));
  } else {
    next(error);
  }
};

/**
 * File Upload Error Handler
 * 
 * Handles file upload specific errors
 */
export const uploadErrorHandler = (error: any, req: Request, res: Response, next: NextFunction): void => {
  if (error.code === 'LIMIT_FILE_SIZE') {
    next(new ApiError('File too large', 400));
  } else if (error.code === 'LIMIT_FILE_COUNT') {
    next(new ApiError('Too many files', 400));
  } else if (error.code === 'LIMIT_UNEXPECTED_FILE') {
    next(new ApiError('Unexpected file field', 400));
  } else {
    next(error);
  }
};
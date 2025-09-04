import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { logger } from '../utils/logger';
import { ApiError } from '../utils/apiError';

/**
 * Validation Middleware
 * 
 * This middleware validates request data using Zod schemas
 * and provides detailed error messages for validation failures.
 */
export const validationMiddleware = (schema: z.ZodSchema<any>) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // Determine which data to validate based on request method
      let dataToValidate: any = {};
      
      if (req.method === 'GET') {
        dataToValidate = req.query;
      } else {
        dataToValidate = {
          body: req.body,
          query: req.query,
          params: req.params,
        };
      }

      // Validate the data
      const validationResult = schema.safeParse(dataToValidate);
      
      if (!validationResult.success) {
        // Format validation errors
        const errors = validationResult.error.errors.map(error => ({
          field: error.path.join('.'),
          message: error.message,
          code: error.code,
        }));

        logger.warn('Validation failed:', {
          url: req.url,
          method: req.method,
          ip: req.ip,
          errors,
          timestamp: new Date().toISOString(),
        });

        // Create detailed error message
        const errorMessage = errors.length === 1 
          ? `Validation error: ${errors[0].message}`
          : `Validation failed for ${errors.length} fields`;

        // Send validation error response
        res.status(400).json({
          success: false,
          error: {
            message: errorMessage,
            statusCode: 400,
            type: 'VALIDATION_ERROR',
            details: errors,
            timestamp: new Date().toISOString(),
          },
        });
        
        return;
      }

      // If validation passes, store validated data in request
      req.validatedData = validationResult.data;
      
      next();
    } catch (error) {
      logger.error('Validation middleware error:', error);
      
      // Send generic validation error
      res.status(400).json({
        success: false,
        error: {
          message: 'Validation processing failed',
          statusCode: 400,
          type: 'VALIDATION_ERROR',
          timestamp: new Date().toISOString(),
        },
      });
    }
  };
};

/**
 * Partial Validation Middleware
 * 
 * Validates partial data (useful for PATCH requests)
 */
export const partialValidationMiddleware = (schema: z.ZodSchema<any>) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // Create partial schema
      const partialSchema = schema.partial();
      
      // Validate the data
      const validationResult = partialSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        // Format validation errors
        const errors = validationResult.error.errors.map(error => ({
          field: error.path.join('.'),
          message: error.message,
          code: error.code,
        }));

        logger.warn('Partial validation failed:', {
          url: req.url,
          method: req.method,
          ip: req.ip,
          errors,
          timestamp: new Date().toISOString(),
        });

        // Send validation error response
        res.status(400).json({
          success: false,
          error: {
            message: 'Partial validation failed',
            statusCode: 400,
            type: 'VALIDATION_ERROR',
            details: errors,
            timestamp: new Date().toISOString(),
          },
        });
        
        return;
      }

      // Store validated data
      req.validatedData = validationResult.data;
      
      next();
    } catch (error) {
      logger.error('Partial validation middleware error:', error);
      
      res.status(400).json({
        success: false,
        error: {
          message: 'Partial validation processing failed',
          statusCode: 400,
          type: 'VALIDATION_ERROR',
          timestamp: new Date().toISOString(),
        },
      });
    }
  };
};

/**
 * File Upload Validation Middleware
 * 
 * Validates file uploads with size and type restrictions
 */
export const fileUploadValidationMiddleware = (options: {
  maxSize?: number;
  allowedTypes?: string[];
  maxFiles?: number;
}) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const files = req.files as Express.Multer.File[];
      
      if (!files || files.length === 0) {
        return next();
      }

      const { maxSize = 5 * 1024 * 1024, allowedTypes = [], maxFiles = 10 } = options;

      // Check file count
      if (files.length > maxFiles) {
        return res.status(400).json({
          success: false,
          error: {
            message: `Maximum ${maxFiles} files allowed`,
            statusCode: 400,
            type: 'FILE_VALIDATION_ERROR',
            timestamp: new Date().toISOString(),
          },
        });
      }

      // Validate each file
      for (const file of files) {
        // Check file size
        if (file.size > maxSize) {
          return res.status(400).json({
            success: false,
            error: {
              message: `File ${file.originalname} is too large. Maximum size is ${Math.round(maxSize / 1024 / 1024)}MB`,
              statusCode: 400,
              type: 'FILE_VALIDATION_ERROR',
              timestamp: new Date().toISOString(),
            },
          });
        }

        // Check file type
        if (allowedTypes.length > 0 && !allowedTypes.includes(file.mimetype)) {
          return res.status(400).json({
            success: false,
            error: {
              message: `File type ${file.mimetype} is not allowed. Allowed types: ${allowedTypes.join(', ')}`,
              statusCode: 400,
              type: 'FILE_VALIDATION_ERROR',
              timestamp: new Date().toISOString(),
            },
          });
        }
      }

      next();
    } catch (error) {
      logger.error('File upload validation middleware error:', error);
      
      res.status(400).json({
        success: false,
        error: {
          message: 'File validation failed',
          statusCode: 400,
          type: 'FILE_VALIDATION_ERROR',
          timestamp: new Date().toISOString(),
        },
      });
    }
  };
};

/**
 * Custom Validation Middleware
 * 
 * Allows custom validation logic
 */
export const customValidationMiddleware = (validator: (data: any) => { success: boolean; errors?: string[] }) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const dataToValidate = {
        body: req.body,
        query: req.query,
        params: req.params,
      };

      const result = validator(dataToValidate);
      
      if (!result.success) {
        logger.warn('Custom validation failed:', {
          url: req.url,
          method: req.method,
          ip: req.ip,
          errors: result.errors,
          timestamp: new Date().toISOString(),
        });

        res.status(400).json({
          success: false,
          error: {
            message: 'Custom validation failed',
            statusCode: 400,
            type: 'CUSTOM_VALIDATION_ERROR',
            details: result.errors,
            timestamp: new Date().toISOString(),
          },
        });
        
        return;
      }

      next();
    } catch (error) {
      logger.error('Custom validation middleware error:', error);
      
      res.status(400).json({
        success: false,
        error: {
          message: 'Custom validation processing failed',
          statusCode: 400,
          type: 'CUSTOM_VALIDATION_ERROR',
          timestamp: new Date().toISOString(),
        },
      });
    }
  };
};

/**
 * Sanitization Middleware
 * 
 * Sanitizes request data before validation
 */
export const sanitizationMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  try {
    // Sanitize body
    if (req.body && typeof req.body === 'object') {
      req.body = sanitizeObject(req.body);
    }

    // Sanitize query
    if (req.query && typeof req.query === 'object') {
      req.query = sanitizeObject(req.query);
    }

    // Sanitize params
    if (req.params && typeof req.params === 'object') {
      req.params = sanitizeObject(req.params);
    }

    next();
  } catch (error) {
    logger.error('Sanitization middleware error:', error);
    next(error);
  }
};

/**
 * Helper function to sanitize objects
 */
function sanitizeObject(obj: any): any {
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item));
  }
  
  if (obj !== null && typeof obj === 'object') {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'string') {
        sanitized[key] = value.trim();
      } else {
        sanitized[key] = sanitizeObject(value);
      }
    }
    return sanitized;
  }
  
  return obj;
}

export default validationMiddleware;

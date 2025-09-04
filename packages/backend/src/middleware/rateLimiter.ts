import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { logger } from '../utils/logger';
import { monitoringService } from '../utils/monitoring';

/**
 * Rate Limiting Configuration
 */
const RATE_LIMIT_CONFIG = {
  // General API rate limit
  GENERAL: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: {
      error: 'Too many requests from this IP, please try again later.',
      retryAfter: '15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: false,
    skipFailedRequests: false,
  },

  // Authentication endpoints (more strict)
  AUTH: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // limit each IP to 5 requests per windowMs
    message: {
      error: 'Too many authentication attempts, please try again later.',
      retryAfter: '15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    skipFailedRequests: false,
  },

  // File upload endpoints (very strict)
  UPLOAD: {
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // limit each IP to 10 uploads per hour
    message: {
      error: 'Too many file uploads, please try again later.',
      retryAfter: '1 hour'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: false,
    skipFailedRequests: false,
  },

  // Search endpoints (moderate)
  SEARCH: {
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 30, // limit each IP to 30 searches per minute
    message: {
      error: 'Too many search requests, please try again later.',
      retryAfter: '1 minute'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: false,
    skipFailedRequests: false,
  },

  // Admin endpoints (very strict)
  ADMIN: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20, // limit each IP to 20 admin requests per windowMs
    message: {
      error: 'Too many admin requests, please try again later.',
      retryAfter: '15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: false,
    skipFailedRequests: false,
  },
};

/**
 * Custom key generator for rate limiting
 * Uses user ID if authenticated, otherwise IP address
 */
const keyGenerator = (req: Request): string => {
  const userId = (req as any).user?.id;
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  
  if (userId) {
    return `user:${userId}`;
  }
  
  return `ip:${ip}`;
};

/**
 * Custom handler for rate limit exceeded
 */
const rateLimitHandler = (req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  const userId = (req as any).user?.id;
  
  logger.warn('Rate limit exceeded:', {
    ip,
    userId,
    url: req.url,
    method: req.method,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString(),
  });

  // Record rate limit violation
  monitoringService.recordRateLimitViolation(ip, userId, req.url);

  // Send rate limit response
  res.status(429).json({
    success: false,
    error: {
      message: 'Too many requests, please try again later.',
      statusCode: 429,
      retryAfter: req.get('Retry-After') || '15 minutes',
      timestamp: new Date().toISOString(),
    },
  });
};

/**
 * General rate limiter for all routes
 */
export const generalRateLimiter = rateLimit({
  ...RATE_LIMIT_CONFIG.GENERAL,
  keyGenerator,
  handler: rateLimitHandler,
  // onLimitReached is deprecated in express-rate-limit v7
  // The handler function now handles this functionality
});

/**
 * Authentication rate limiter
 */
export const authRateLimiter = rateLimit({
  ...RATE_LIMIT_CONFIG.AUTH,
  keyGenerator,
  handler: rateLimitHandler,
  // onLimitReached is deprecated in express-rate-limit v7
  // The handler function now handles this functionality
});

/**
 * File upload rate limiter
 */
export const uploadRateLimiter = rateLimit({
  ...RATE_LIMIT_CONFIG.UPLOAD,
  keyGenerator,
  handler: rateLimitHandler,
  // onLimitReached is deprecated in express-rate-limit v7
  // The handler function now handles this functionality
});

/**
 * Search rate limiter
 */
export const searchRateLimiter = rateLimit({
  ...RATE_LIMIT_CONFIG.SEARCH,
  keyGenerator,
  handler: rateLimitHandler,
  // onLimitReached is deprecated in express-rate-limit v7
  // The handler function now handles this functionality
});

/**
 * Admin rate limiter
 */
export const adminRateLimiter = rateLimit({
  ...RATE_LIMIT_CONFIG.ADMIN,
  keyGenerator,
  handler: rateLimitHandler,
  // onLimitReached is deprecated in express-rate-limit v7
  // The handler function now handles this functionality
});

/**
 * Main rate limiter middleware
 * Applies appropriate rate limiting based on route
 */
export const rateLimiter = (req: Request, res: Response, next: NextFunction): void => {
  const path = req.path;
  
  // Apply different rate limits based on endpoint
  if (path.startsWith('/api/auth')) {
    authRateLimiter(req, res, next);
  } else if (path.startsWith('/api/upload')) {
    uploadRateLimiter(req, res, next);
  } else if (path.startsWith('/api/search')) {
    searchRateLimiter(req, res, next);
  } else if (path.startsWith('/api/admin')) {
    adminRateLimiter(req, res, next);
  } else {
    // Apply general rate limit to all other routes
    generalRateLimiter(req, res, next);
  }
};

/**
 * Dynamic rate limiter for specific endpoints
 * Allows custom rate limiting for specific use cases
 */
export const createDynamicRateLimiter = (config: {
  windowMs: number;
  max: number;
  message?: string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}) => {
  return rateLimit({
    ...config,
    keyGenerator,
    handler: rateLimitHandler,
    standardHeaders: true,
    legacyHeaders: false,
    // onLimitReached is deprecated in express-rate-limit v7
    // The handler function now handles this functionality
  });
};

/**
 * Whitelist middleware for bypassing rate limits
 * Useful for trusted IPs or API keys
 */
export const rateLimitWhitelist = (req: Request, res: Response, next: NextFunction): void => {
  const trustedIPs = process.env.TRUSTED_IPS?.split(',') || [];
  const apiKey = req.headers['x-api-key'];
  const trustedApiKey = process.env.TRUSTED_API_KEY;
  
  // Check if IP is whitelisted
  if (trustedIPs.includes(req.ip || '')) {
    req.rateLimitBypass = true;
    return next();
  }
  
  // Check if API key is trusted
  if (apiKey && apiKey === trustedApiKey) {
    req.rateLimitBypass = true;
    return next();
  }
  
  next();
};

export default rateLimiter;

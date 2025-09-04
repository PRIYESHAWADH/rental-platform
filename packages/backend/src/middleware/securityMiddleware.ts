import { Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import { logger } from '../utils/logger';
import { monitoringService } from '../utils/monitoring';
import { securityUtils } from '../utils/security';

/**
 * Security Middleware Configuration
 */
const SECURITY_CONFIG = {
  // CORS configuration
  CORS: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'X-CSRF-Token',
      'X-API-Key',
      'Accept',
      'Origin',
    ],
    exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
    maxAge: 86400, // 24 hours
  },

  // Helmet configuration
  HELMET: {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'"],
        frameSrc: ["'none'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: [],
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: { policy: 'same-origin' },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    dnsPrefetchControl: { allow: false },
    frameguard: { action: 'deny' },
    hidePoweredBy: true,
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
    ieNoOpen: true,
    noSniff: true,
    permittedCrossDomainPolicies: { permittedPolicies: 'none' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    xssFilter: true,
  },

  // Rate limiting for security endpoints
  SECURITY_RATE_LIMIT: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // limit each IP to 10 security-related requests per windowMs
  },
};

/**
 * Security Headers Middleware
 * Sets various security headers for all responses
 */
export const securityHeaders = (req: Request, res: Response, next: NextFunction): void => {
  // Security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  
  // Custom security headers
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('X-Download-Options', 'noopen');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  
  // Remove server information
  res.removeHeader('Server');
  res.removeHeader('X-Powered-By');
  
  next();
};

/**
 * CSRF Protection Middleware
 * Generates and validates CSRF tokens
 */
export const csrfProtection = (req: Request, res: Response, next: NextFunction): void => {
  // Skip CSRF for GET requests and public endpoints
  if (req.method === 'GET' || req.path.startsWith('/api/auth/login') || req.path.startsWith('/api/auth/register')) {
    return next();
  }

  const csrfToken = req.headers['x-csrf-token'] as string;
  const sessionToken = req.headers['authorization']?.replace('Bearer ', '') || req.cookies?.csrfToken;

  if (!csrfToken && !sessionToken) {
    logger.warn('CSRF token missing:', {
      ip: req.ip,
      url: req.url,
      method: req.method,
      timestamp: new Date().toISOString(),
    });
    
    return res.status(403).json({
      success: false,
      error: {
        message: 'CSRF token missing',
        statusCode: 403,
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Validate CSRF token
  try {
    const isValid = securityUtils.csrf.verifyToken(csrfToken || sessionToken);
    if (!isValid) {
      logger.warn('Invalid CSRF token:', {
        ip: req.ip,
        url: req.url,
        method: req.method,
        timestamp: new Date().toISOString(),
      });
      
      return res.status(403).json({
        success: false,
        error: {
          message: 'Invalid CSRF token',
          statusCode: 403,
          timestamp: new Date().toISOString(),
        },
      });
    }
  } catch (error) {
    logger.error('CSRF validation error:', error);
    return res.status(403).json({
      success: false,
      error: {
        message: 'CSRF validation failed',
        statusCode: 403,
        timestamp: new Date().toISOString(),
      },
    });
  }

  next();
};

/**
 * Input Sanitization Middleware
 * Sanitizes request body, query, and params
 */
export const inputSanitization = (req: Request, res: Response, next: NextFunction): void => {
  try {
    // Sanitize request body
    if (req.body && typeof req.body === 'object') {
      req.body = securityUtils.sanitization.sanitizeObject(req.body);
    }

    // Sanitize query parameters
    if (req.query && typeof req.query === 'object') {
      req.query = securityUtils.sanitization.sanitizeObject(req.query);
    }

    // Sanitize URL parameters
    if (req.params && typeof req.params === 'object') {
      req.params = securityUtils.sanitization.sanitizeObject(req.params);
    }

    // Sanitize headers (except essential ones)
    const sanitizedHeaders: any = {};
    Object.keys(req.headers).forEach(key => {
      if (!['authorization', 'cookie', 'content-type', 'content-length'].includes(key.toLowerCase())) {
        sanitizedHeaders[key] = securityUtils.sanitization.sanitizeString(req.headers[key] as string);
      } else {
        sanitizedHeaders[key] = req.headers[key];
      }
    });
    req.headers = sanitizedHeaders;

  } catch (error) {
    logger.error('Input sanitization error:', error);
    return res.status(400).json({
      success: false,
      error: {
        message: 'Invalid input detected',
        statusCode: 400,
        timestamp: new Date().toISOString(),
      },
    });
  }

  next();
};

/**
 * Request Validation Middleware
 * Validates request structure and content
 */
export const requestValidation = (req: Request, res: Response, next: NextFunction): void => {
  try {
    // Check for suspicious patterns
    const suspiciousPatterns = [
      /<script/i,
      /javascript:/i,
      /vbscript:/i,
      /onload/i,
      /onerror/i,
      /onclick/i,
      /eval\(/i,
      /expression\(/i,
      /<iframe/i,
      /<object/i,
      /<embed/i,
    ];

    const requestString = JSON.stringify({
      body: req.body,
      query: req.query,
      params: req.params,
      headers: req.headers,
    });

    for (const pattern of suspiciousPatterns) {
      if (pattern.test(requestString)) {
        logger.warn('Suspicious request pattern detected:', {
          ip: req.ip,
          url: req.url,
          method: req.method,
          pattern: pattern.source,
          timestamp: new Date().toISOString(),
        });

        // Record security event
        monitoringService.recordSecurityEvent('suspicious_pattern', req.ip, req.url);

        return res.status(400).json({
          success: false,
          error: {
            message: 'Suspicious request pattern detected',
            statusCode: 400,
            timestamp: new Date().toISOString(),
          },
        });
      }
    }

    // Validate content length
    const contentLength = parseInt(req.headers['content-length'] || '0');
    const maxContentLength = parseInt(process.env.MAX_CONTENT_LENGTH || '10485760'); // 10MB default

    if (contentLength > maxContentLength) {
      logger.warn('Request content length exceeded:', {
        ip: req.ip,
        url: req.url,
        contentLength,
        maxContentLength,
        timestamp: new Date().toISOString(),
      });

      return res.status(413).json({
        success: false,
        error: {
          message: 'Request entity too large',
          statusCode: 413,
          timestamp: new Date().toISOString(),
        },
      });
    }

  } catch (error) {
    logger.error('Request validation error:', error);
    return res.status(400).json({
      success: false,
      error: {
        message: 'Request validation failed',
        statusCode: 400,
        timestamp: new Date().toISOString(),
      },
    });
  }

  next();
};

/**
 * IP Filtering Middleware
 * Blocks requests from blacklisted IPs
 */
export const ipFiltering = (req: Request, res: Response, next: NextFunction): void => {
  const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
  const blacklistedIPs = process.env.BLACKLISTED_IPS?.split(',') || [];

  if (blacklistedIPs.includes(clientIP)) {
    logger.warn('Request from blacklisted IP:', {
      ip: clientIP,
      url: req.url,
      method: req.method,
      timestamp: new Date().toISOString(),
    });

    // Record security event
    monitoringService.recordSecurityEvent('blacklisted_ip', clientIP, req.url);

    return res.status(403).json({
      success: false,
      error: {
        message: 'Access denied',
        statusCode: 403,
        timestamp: new Date().toISOString(),
      },
    });
  }

  next();
};

/**
 * API Key Validation Middleware
 * Validates API keys for protected endpoints
 */
export const apiKeyValidation = (req: Request, res: Response, next: NextFunction): void => {
  const apiKey = req.headers['x-api-key'] as string;
  const requiredApiKey = process.env.REQUIRED_API_KEY;

  // Skip for public endpoints
  if (req.path.startsWith('/api/auth/login') || req.path.startsWith('/api/auth/register') || req.path === '/health') {
    return next();
  }

  if (requiredApiKey && !apiKey) {
    logger.warn('API key missing:', {
      ip: req.ip,
      url: req.url,
      method: req.method,
      timestamp: new Date().toISOString(),
    });

    return res.status(401).json({
      success: false,
      error: {
        message: 'API key required',
        statusCode: 401,
        timestamp: new Date().toISOString(),
      },
    });
  }

  if (requiredApiKey && apiKey !== requiredApiKey) {
    logger.warn('Invalid API key:', {
      ip: req.ip,
      url: req.url,
      method: req.method,
      timestamp: new Date().toISOString(),
    });

    // Record security event
    monitoringService.recordSecurityEvent('invalid_api_key', req.ip, req.url);

    return res.status(401).json({
      success: false,
      error: {
        message: 'Invalid API key',
        statusCode: 401,
        timestamp: new Date().toISOString(),
      },
    });
  }

  next();
};

/**
 * Main Security Middleware
 * Combines all security measures
 */
export const securityMiddleware = [
  ipFiltering,
  securityHeaders,
  inputSanitization,
  requestValidation,
  csrfProtection,
  apiKeyValidation,
  securityMonitoring,
];

/**
 * Security Monitoring Middleware
 * Records security-related events for monitoring
 */
export const securityMonitoring = (req: Request, res: Response, next: NextFunction): void => {
  // Record request for security monitoring
  monitoringService.recordRequest(req.method, req.path, req.ip);

  // Monitor for potential security threats
  const threatIndicators = {
    suspiciousUserAgent: /bot|crawler|scanner|spider/i.test(req.get('User-Agent') || ''),
    rapidRequests: false, // This would be checked by rate limiting
    unusualPath: /\.\.|\.\.\/|\.\.\\|\.\.%2f|\.\.%5c/i.test(req.path),
    suspiciousHeaders: Object.keys(req.headers).some(key => 
      /x-forwarded|x-real-ip|cf-connecting-ip/i.test(key)
    ),
  };

  if (Object.values(threatIndicators).some(Boolean)) {
    logger.warn('Potential security threat detected:', {
      ip: req.ip,
      url: req.url,
      method: req.method,
      indicators: threatIndicators,
      timestamp: new Date().toISOString(),
    });

    // Record security event
    monitoringService.recordSecurityEvent('potential_threat', req.ip, req.url);
  }

  next();
};

export default securityMiddleware;

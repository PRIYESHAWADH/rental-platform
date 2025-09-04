import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { logger } from './logger';
import { JWT_CONFIG } from '../config/config';

/**
 * Security Utilities
 * 
 * This file provides comprehensive security functions including:
 * - Password hashing and verification
 * - JWT token generation and verification
 * - CSRF token generation and validation
 * - Rate limiting utilities
 * - Input sanitization
 * - Security headers
 */

// Security configuration
const SECURITY_CONFIG = {
  // JWT settings
  JWT_SECRET: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-key-change-in-production',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  
  // Password settings
  SALT_ROUNDS: 12,
  MIN_PASSWORD_LENGTH: 8,
  MAX_PASSWORD_LENGTH: 128,
  
  // CSRF settings
  CSRF_SECRET: process.env.CSRF_SECRET || 'your-csrf-secret-key-change-in-production',
  CSRF_EXPIRES_IN: 24 * 60 * 60 * 1000, // 24 hours
  
  // Rate limiting
  RATE_LIMIT_WINDOW: 15 * 60 * 1000, // 15 minutes
  RATE_LIMIT_MAX: 100, // 100 requests per window
  
  // Session settings
  SESSION_SECRET: process.env.SESSION_SECRET || 'your-session-secret-key-change-in-production',
  SESSION_EXPIRES_IN: 24 * 60 * 60 * 1000, // 24 hours
  
  // Security headers
  SECURITY_HEADERS: {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
  },
} as const;

// Password utilities
export class PasswordUtils {
  /**
   * Hash a password using bcrypt
   */
  static async hashPassword(password: string): Promise<string> {
    try {
      if (password.length < SECURITY_CONFIG.MIN_PASSWORD_LENGTH) {
        throw new Error(`Password must be at least ${SECURITY_CONFIG.MIN_PASSWORD_LENGTH} characters long`);
      }
      
      if (password.length > SECURITY_CONFIG.MAX_PASSWORD_LENGTH) {
        throw new Error(`Password must be at most ${SECURITY_CONFIG.MAX_PASSWORD_LENGTH} characters long`);
      }
      
      const salt = await bcrypt.genSalt(SECURITY_CONFIG.SALT_ROUNDS);
      const hashedPassword = await bcrypt.hash(password, salt);
      
      logger.info('Password hashed successfully');
      return hashedPassword;
    } catch (error) {
      logger.error('Failed to hash password', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  }

  /**
   * Verify a password against its hash
   */
  static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    try {
      const isValid = await bcrypt.compare(password, hashedPassword);
      
      if (isValid) {
        logger.info('Password verified successfully');
      } else {
        logger.warn('Password verification failed');
      }
      
      return isValid;
    } catch (error) {
      logger.error('Failed to verify password', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return false;
    }
  }

  /**
   * Check password strength
   */
  static checkPasswordStrength(password: string): {
    score: number;
    feedback: string[];
    isStrong: boolean;
  } {
    const feedback: string[] = [];
    let score = 0;

    // Length check
    if (password.length >= 8) score += 1;
    else feedback.push('Password should be at least 8 characters long');

    // Character variety checks
    if (/[a-z]/.test(password)) score += 1;
    else feedback.push('Password should contain at least one lowercase letter');

    if (/[A-Z]/.test(password)) score += 1;
    else feedback.push('Password should contain at least one uppercase letter');

    if (/[0-9]/.test(password)) score += 1;
    else feedback.push('Password should contain at least one number');

    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    else feedback.push('Password should contain at least one special character');

    // Common password check
    const commonPasswords = [
      'password', '123456', '123456789', 'qwerty', 'abc123',
      'password123', 'admin', 'letmein', 'welcome', 'monkey'
    ];
    
    if (commonPasswords.includes(password.toLowerCase())) {
      score = 0;
      feedback.push('Password is too common, please choose a more unique password');
    }

    const isStrong = score >= 4;
    
    if (isStrong) {
      feedback.push('Password is strong!');
    }

    return { score, feedback, isStrong };
  }

  /**
   * Generate a random password
   */
  static generateRandomPassword(length: number = 12): string {
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    
    // Ensure at least one character from each category
    password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)];
    password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
    password += '0123456789'[Math.floor(Math.random() * 10)];
    password += '!@#$%^&*'[Math.floor(Math.random() * 8)];
    
    // Fill the rest randomly
    for (let i = 4; i < length; i++) {
      password += charset[Math.floor(Math.random() * charset.length)];
    }
    
    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }
}

// JWT utilities
export class JWTUtils {
  /**
   * Generate access token
   */
  static generateAccessToken(payload: Record<string, any>): string {
    try {
      const token = jwt.sign(payload, JWT_CONFIG.ACCESS_TOKEN_SECRET, {
        expiresIn: JWT_CONFIG.ACCESS_TOKEN_EXPIRY as any,
      });
      
      logger.info('Access token generated successfully', { userId: payload.userId });
      return token;
    } catch (error) {
      logger.error('Failed to generate access token', {
        error: error instanceof Error ? error.message : 'Unknown error',
        payload,
      });
      throw error;
    }
  }

  /**
   * Generate refresh token
   */
  static generateRefreshToken(payload: Record<string, any>): string {
    try {
      const token = jwt.sign(payload, JWT_CONFIG.REFRESH_TOKEN_SECRET, {
        expiresIn: JWT_CONFIG.REFRESH_TOKEN_EXPIRY as any,
      });
      
      logger.info('Refresh token generated successfully', { userId: payload.userId });
      return token;
    } catch (error) {
      logger.error('Failed to generate refresh token', {
        error: error instanceof Error ? error.message : 'Unknown error',
        payload,
      });
      throw error;
    }
  }

  /**
   * Verify access token
   */
  static verifyAccessToken(token: string): any {
    try {
      const decoded = jwt.verify(token, JWT_CONFIG.ACCESS_TOKEN_SECRET, {
        issuer: 'rental-platform',
        audience: 'rental-platform-users',
      });
      
      logger.info('Access token verified successfully');
      return decoded;
    } catch (error) {
      logger.warn('Access token verification failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  }

  /**
   * Verify refresh token
   */
  static verifyRefreshToken(token: string): any {
    try {
      const decoded = jwt.verify(token, JWT_CONFIG.REFRESH_TOKEN_SECRET, {
        issuer: 'rental-platform',
        audience: 'rental-platform-users',
      });
      
      logger.info('Refresh token verified successfully');
      return decoded;
    } catch (error) {
      logger.warn('Refresh token verification failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  }

  /**
   * Decode token without verification (for debugging)
   */
  static decodeToken(token: string): any {
    try {
      return jwt.decode(token);
    } catch (error) {
      logger.error('Failed to decode token', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return null;
    }
  }

  /**
   * Get token expiration time
   */
  static getTokenExpiration(token: string): Date | null {
    try {
      const decoded = jwt.decode(token) as any;
      if (decoded && decoded.exp) {
        return new Date(decoded.exp * 1000);
      }
      return null;
    } catch (error) {
      logger.error('Failed to get token expiration', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return null;
    }
  }
}

// CSRF utilities
export class CSRFUtils {
  /**
   * Generate CSRF token
   */
  static generateCSRFToken(): string {
    try {
      const token = crypto.randomBytes(32).toString('hex');
      const timestamp = Date.now();
      const signature = crypto
        .createHmac('sha256', SECURITY_CONFIG.CSRF_SECRET)
        .update(`${token}${timestamp}`)
        .digest('hex');
      
      const csrfToken = `${token}.${timestamp}.${signature}`;
      
      logger.info('CSRF token generated successfully');
      return csrfToken;
    } catch (error) {
      logger.error('Failed to generate CSRF token', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      throw error;
    }
  }

  /**
   * Verify CSRF token
   */
  static verifyCSRFToken(token: string): boolean {
    try {
      const [tokenPart, timestamp, signature] = token.split('.');
      
      if (!tokenPart || !timestamp || !signature) {
        return false;
      }
      
      // Check if token is expired
      const tokenAge = Date.now() - parseInt(timestamp);
      if (tokenAge > SECURITY_CONFIG.CSRF_EXPIRES_IN) {
        logger.warn('CSRF token expired');
        return false;
      }
      
      // Verify signature
      const expectedSignature = crypto
        .createHmac('sha256', SECURITY_CONFIG.CSRF_SECRET)
        .update(`${tokenPart}${timestamp}`)
        .digest('hex');
      
      const isValid = crypto.timingSafeEqual(
        Buffer.from(signature, 'hex'),
        Buffer.from(expectedSignature, 'hex')
      );
      
      if (isValid) {
        logger.info('CSRF token verified successfully');
      } else {
        logger.warn('CSRF token verification failed');
      }
      
      return isValid;
    } catch (error) {
      logger.error('Failed to verify CSRF token', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return false;
    }
  }
}

// Rate limiting utilities
export class RateLimitUtils {
  private static rateLimitStore = new Map<string, { count: number; resetTime: number }>();

  /**
   * Check if request is within rate limit
   */
  static checkRateLimit(identifier: string, maxRequests: number = SECURITY_CONFIG.RATE_LIMIT_MAX): boolean {
    try {
      const now = Date.now();
      const windowStart = now - SECURITY_CONFIG.RATE_LIMIT_WINDOW;
      
      const current = this.rateLimitStore.get(identifier);
      
      if (!current || current.resetTime < now) {
        // Reset or create new entry
        this.rateLimitStore.set(identifier, {
          count: 1,
          resetTime: now + SECURITY_CONFIG.RATE_LIMIT_WINDOW,
        });
        return true;
      }
      
      if (current.count >= maxRequests) {
        logger.warn('Rate limit exceeded', { identifier, maxRequests });
        return false;
      }
      
      // Increment count
      current.count++;
      return true;
    } catch (error) {
      logger.error('Failed to check rate limit', {
        error: error instanceof Error ? error.message : 'Unknown error',
        identifier,
      });
      return true; // Allow request if rate limiting fails
    }
  }

  /**
   * Get rate limit info
   */
  static getRateLimitInfo(identifier: string): {
    remaining: number;
    resetTime: number;
    limit: number;
  } | null {
    try {
      const current = this.rateLimitStore.get(identifier);
      if (!current) {
        return null;
      }
      
      const now = Date.now();
      if (current.resetTime < now) {
        return null; // Expired
      }
      
      return {
        remaining: Math.max(0, SECURITY_CONFIG.RATE_LIMIT_MAX - current.count),
        resetTime: current.resetTime,
        limit: SECURITY_CONFIG.RATE_LIMIT_MAX,
      };
    } catch (error) {
      logger.error('Failed to get rate limit info', {
        error: error instanceof Error ? error.message : 'Unknown error',
        identifier,
      });
      return null;
    }
  }

  /**
   * Clear rate limit for identifier
   */
  static clearRateLimit(identifier: string): void {
    try {
      this.rateLimitStore.delete(identifier);
      logger.info('Rate limit cleared', { identifier });
    } catch (error) {
      logger.error('Failed to clear rate limit', {
        error: error instanceof Error ? error.message : 'Unknown error',
        identifier,
      });
    }
  }

  /**
   * Clean up expired rate limit entries
   */
  static cleanupExpiredEntries(): void {
    try {
      const now = Date.now();
      for (const [identifier, data] of this.rateLimitStore.entries()) {
        if (data.resetTime < now) {
          this.rateLimitStore.delete(identifier);
        }
      }
      
      logger.info('Expired rate limit entries cleaned up');
    } catch (error) {
      logger.error('Failed to cleanup expired rate limit entries', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}

// Input sanitization utilities
export class SanitizationUtils {
  /**
   * Sanitize HTML input
   */
  static sanitizeHTML(input: string): string {
    if (!input) return input;
    
    return input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }

  /**
   * Sanitize SQL input (basic)
   */
  static sanitizeSQL(input: string): string {
    if (!input) return input;
    
    // Remove common SQL injection patterns
    const sqlPatterns = [
      /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|SCRIPT)\b)/gi,
      /(\b(OR|AND)\s+\d+\s*=\s*\d+)/gi,
      /(\b(OR|AND)\s+['"]?\w+['"]?\s*=\s*['"]?\w+['"]?)/gi,
      /(--|\/\*|\*\/)/g,
      /(;|\b(WAITFOR|DELAY)\b)/gi,
    ];
    
    let sanitized = input;
    sqlPatterns.forEach(pattern => {
      sanitized = sanitized.replace(pattern, '');
    });
    
    return sanitized.trim();
  }

  /**
   * Sanitize file path
   */
  static sanitizeFilePath(input: string): string {
    if (!input) return input;
    
    return input
      .replace(/\.\./g, '') // Remove directory traversal
      .replace(/[<>:"|?*]/g, '') // Remove invalid characters
      .replace(/\/{2,}/g, '/') // Normalize slashes
      .trim();
  }

  /**
   * Validate email format
   */
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Validate phone number format
   */
  static validatePhone(phone: string): boolean {
    const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
    return phoneRegex.test(phone);
  }

  /**
   * Validate URL format
   */
  static validateURL(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }
}

// Security headers utilities
export class SecurityHeadersUtils {
  /**
   * Get security headers
   */
  static getSecurityHeaders(): Record<string, string> {
    return {
      ...SECURITY_CONFIG.SECURITY_HEADERS,
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' https:; connect-src 'self' https:;",
    };
  }

  /**
   * Get CORS headers
   */
  static getCORSHeaders(origin?: string): Record<string, string> {
    const allowedOrigins = process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'];
    const isAllowedOrigin = origin && allowedOrigins.includes(origin);
    
    return {
      'Access-Control-Allow-Origin': isAllowedOrigin ? origin : allowedOrigins[0],
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-CSRF-Token',
      'Access-Control-Allow-Credentials': 'true',
      'Access-Control-Max-Age': '86400', // 24 hours
    };
  }
}

// Crypto utilities
export class CryptoUtils {
  /**
   * Generate random string
   */
  static generateRandomString(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * Generate random bytes
   */
  static generateRandomBytes(length: number = 32): Buffer {
    return crypto.randomBytes(length);
  }

  /**
   * Hash string with SHA-256
   */
  static hashSHA256(input: string): string {
    return crypto.createHash('sha256').update(input).digest('hex');
  }

  /**
   * Hash string with SHA-512
   */
  static hashSHA512(input: string): string {
    return crypto.createHash('sha512').update(input).digest('hex');
  }

  /**
   * Create HMAC
   */
  static createHMAC(data: string, secret: string, algorithm: string = 'sha256'): string {
    return crypto.createHmac(algorithm, secret).update(data).digest('hex');
  }
}

// Export all security utilities
export const securityUtils = {
  PasswordUtils,
  JWTUtils,
  CSRFUtils,
  RateLimitUtils,
  SanitizationUtils,
  SecurityHeadersUtils,
  CryptoUtils,
};

// Export configuration
export { SECURITY_CONFIG };

// Export default
export default securityUtils;

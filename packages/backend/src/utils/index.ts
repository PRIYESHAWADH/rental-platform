/**
 * Utils Index
 * 
 * This file exports all utility functions and classes from the utils directory
 */

// Export all utilities
export * from './logger';
export * from './email';
export * from './fileUpload';
export * from './constants';
export * from './validation';
export * from './security';
export * from './cache';
export * from './monitoring';

// Export specific utilities
export { logger } from './logger';
export { monitoringService } from './monitoring';
export { cacheService } from './cache';
export { validationSchemas } from './validation';
export { securityUtils } from './security';
export { VALIDATION_RULES } from './constants';

// Import for local use
import { logger } from './logger';
import { monitoringService } from './monitoring';
import { cacheService } from './cache';
import { validationSchemas } from './validation';
import { securityUtils } from './security';
import { VALIDATION_RULES } from './constants';

// Import email functions
import {
  sendEmail,
  sendEmailWithTemplate,
  sendBulkEmails,
  sendWelcomeEmail,
  sendEmailVerification,
  sendPasswordReset,
  sendBookingConfirmation,
  sendPaymentConfirmation,
  sendMaintenanceRequest,
  testEmailConfiguration,
  getEmailConfigurationInfo,
  emailTemplates,
} from './email';

// Import fileUpload functions
import {
  localUpload,
  memoryUpload,
  s3Upload,
  fileUploadConfig,
  validateFile,
  getFileExtension,
  isImageFile,
  isDocumentFile,
  generateThumbnail,
  cleanupOldFiles,
} from './fileUpload';

// Export configs
export { 
  SERVER_CONFIG, 
  DB_CONFIG, 
  JWT_CONFIG, 
  EMAIL_CONFIG, 
  STORAGE_CONFIG, 
  PAYMENT_CONFIG, 
  SECURITY_CONFIG, 
  LOGGING_CONFIG 
} from '../config/config';

// Utility functions
export const utils = {
  // String utilities
  capitalize: (str: string): string => str.charAt(0).toUpperCase() + str.slice(1).toLowerCase(),
  slugify: (str: string): string => str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
  truncate: (str: string, length: number): string => str.length > length ? str.substring(0, length) + '...' : str,
  
  // Number utilities
  formatCurrency: (amount: number, currency: string = 'USD'): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  },
  formatNumber: (num: number): string => new Intl.NumberFormat('en-US').format(num),
  roundToDecimals: (num: number, decimals: number = 2): number => {
    return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
  },
  
  // Date utilities
  formatDate: (date: Date | string, format: 'short' | 'long' | 'relative' = 'short'): string => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    switch (format) {
      case 'long':
        return dateObj.toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        });
      case 'relative':
        return getRelativeTimeString(dateObj);
      default:
        return dateObj.toLocaleDateString('en-US');
    }
  },
  getRelativeTimeString: (date: Date): string => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    if (diffInSeconds < 31536000) return `${Math.floor(diffInSeconds / 2592000)} months ago`;
    return `${Math.floor(diffInSeconds / 31536000)} years ago`;
  },
  
  // Array utilities
  chunk: <T>(array: T[], size: number): T[][] => {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  },
  unique: <T>(array: T[]): T[] => [...new Set(array)],
  shuffle: <T>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  },
  
  // Object utilities
  deepClone: <T>(obj: T): T => JSON.parse(JSON.stringify(obj)),
  pick: <T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> => {
    const result = {} as Pick<T, K>;
    keys.forEach(key => {
      if (key in obj) {
        result[key] = obj[key];
      }
    });
    return result;
  },
  omit: <T, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> => {
    const result = { ...obj };
    keys.forEach(key => delete result[key]);
    return result;
  },
  
  // Validation utilities
  isValidEmail: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },
  isValidPhone: (phone: string): boolean => {
    const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
    return phoneRegex.test(phone);
  },
  isValidUrl: (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  },
  
  // Async utilities
  delay: (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms)),
  retry: async <T>(
    fn: () => Promise<T>,
    maxRetries: number = 3,
    delayMs: number = 1000
  ): Promise<T> => {
    try {
      return await fn();
    } catch (error) {
      if (maxRetries <= 0) throw error;
      await utils.delay(delayMs);
      return utils.retry(fn, maxRetries - 1, delayMs * 2);
    }
  },
  
  // Random utilities
  randomString: (length: number = 8): string => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },
  randomNumber: (min: number, max: number): number => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },
  
  // File utilities
  getFileExtension: (filename: string): string => {
    return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
  },
  getFileSize: (bytes: number): string => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  },
  
  // Network utilities
  isValidIpAddress: (ip: string): boolean => {
    const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
    const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
    return ipv4Regex.test(ip) || ipv6Regex.test(ip);
  },
  isValidPort: (port: number): boolean => {
    return port >= 1 && port <= 65535;
  },
  
  // Crypto utilities
  generateHash: (input: string): string => {
    let hash = 0;
    if (input.length === 0) return hash.toString();
    for (let i = 0; i < input.length; i++) {
      const char = input.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
  },
  
  // Color utilities
  hexToRgb: (hex: string): { r: number; g: number; b: number } | null => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : null;
  },
  rgbToHex: (r: number, g: number, b: number): string => {
    return '#' + [r, g, b].map(x => {
      const hex = x.toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('');
  },
  
  // Time utilities
  formatDuration: (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  },
  getTimeAgo: (date: Date): string => {
    return utils.formatDate(date, 'relative');
  },
  
  // Text utilities
  countWords: (text: string): number => {
    return text.trim().split(/\s+/).length;
  },
  countCharacters: (text: string, includeSpaces: boolean = true): number => {
    return includeSpaces ? text.length : text.replace(/\s/g, '').length;
  },
  extractExcerpt: (text: string, maxLength: number = 150): string => {
    if (text.length <= maxLength) return text;
    const truncated = text.substring(0, maxLength);
    const lastSpace = truncated.lastIndexOf(' ');
    return lastSpace > 0 ? truncated.substring(0, lastSpace) + '...' : truncated + '...';
  },
  
  // Math utilities
  clamp: (value: number, min: number, max: number): number => {
    return Math.min(Math.max(value, min), max);
  },
  lerp: (start: number, end: number, factor: number): number => {
    return start + (end - start) * factor;
  },
  mapRange: (value: number, inMin: number, inMax: number, outMin: number, outMax: number): number => {
    return ((value - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin;
  },
  
  // URL utilities
  buildQueryString: (params: Record<string, any>): string => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        searchParams.append(key, String(value));
      }
    });
    return searchParams.toString();
  },
  parseQueryString: (queryString: string): Record<string, string> => {
    const params = new URLSearchParams(queryString);
    const result: Record<string, string> = {};
    params.forEach((value, key) => {
      result[key] = value;
    });
    return result;
  },
  
  // Environment utilities
  isDevelopment: (): boolean => process.env.NODE_ENV === 'development',
  isProduction: (): boolean => process.env.NODE_ENV === 'production',
  isTest: (): boolean => process.env.NODE_ENV === 'test',
  
  // Platform utilities
  isWindows: (): boolean => process.platform === 'win32',
  isMac: (): boolean => process.platform === 'darwin',
  isLinux: (): boolean => process.platform === 'linux',
  
  // Process utilities
  getProcessInfo: () => ({
    pid: process.pid,
    version: process.version,
    platform: process.platform,
    arch: process.arch,
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
  }),
  
  // Error utilities
  getErrorMessage: (error: unknown): string => {
    if (error instanceof Error) return error.message;
    if (typeof error === 'string') return error;
    return 'Unknown error occurred';
  },
  getErrorStack: (error: unknown): string | undefined => {
    if (error instanceof Error) return error.stack;
    return undefined;
  },
  
  // Type utilities
  isObject: (value: unknown): value is Record<string, any> => {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  },
  isArray: (value: unknown): value is any[] => {
    return Array.isArray(value);
  },
  isFunction: (value: unknown): value is Function => {
    return typeof value === 'function';
  },
  isString: (value: unknown): value is string => {
    return typeof value === 'string';
  },
  isNumber: (value: unknown): value is number => {
    return typeof value === 'number' && !isNaN(value);
  },
  isBoolean: (value: unknown): value is boolean => {
    return typeof value === 'boolean';
  },
  isNull: (value: unknown): value is null => {
    return value === null;
  },
  isUndefined: (value: unknown): value is undefined => {
    return value === undefined;
  },
  
  // Async iterator utilities
  asyncForEach: async <T>(
    array: T[],
    callback: (item: T, index: number, array: T[]) => Promise<void>
  ): Promise<void> => {
    for (let index = 0; index < array.length; index++) {
      await callback(array[index], index, array);
    }
  },
  asyncMap: async <T, U>(
    array: T[],
    callback: (item: T, index: number, array: T[]) => Promise<U>
  ): Promise<U[]> => {
    const results: U[] = [];
    for (let index = 0; index < array.length; index++) {
      results.push(await callback(array[index], index, array));
    }
    return results;
  },
  asyncFilter: async <T>(
    array: T[],
    callback: (item: T, index: number, array: T[]) => Promise<boolean>
  ): Promise<T[]> => {
    const results: T[] = [];
    for (let index = 0; index < array.length; index++) {
      if (await callback(array[index], index, array)) {
        results.push(array[index]);
      }
    }
    return results;
  },
  
  // Event utilities
  debounce: <T extends (...args: any[]) => any>(
    func: T,
    wait: number
  ): ((...args: Parameters<T>) => void) => {
    let timeout: NodeJS.Timeout;
    return (...args: Parameters<T>) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  },
  throttle: <T extends (...args: any[]) => any>(
    func: T,
    limit: number
  ): ((...args: Parameters<T>) => void) => {
    let inThrottle: boolean;
    return (...args: Parameters<T>) => {
      if (!inThrottle) {
        func(...args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },
  
  // Queue utilities
  createQueue: <T>() => {
    const queue: T[] = [];
    return {
      enqueue: (item: T) => queue.push(item),
      dequeue: (): T | undefined => queue.shift(),
      peek: (): T | undefined => queue[0],
      isEmpty: (): boolean => queue.length === 0,
      size: (): number => queue.length,
      clear: () => queue.length = 0,
    };
  },
  
  // Cache utilities
  createSimpleCache: <T>(ttl: number = 60000) => {
    const cache = new Map<string, { value: T; timestamp: number }>();
    return {
      set: (key: string, value: T) => {
        cache.set(key, { value, timestamp: Date.now() });
      },
      get: (key: string): T | undefined => {
        const item = cache.get(key);
        if (!item) return undefined;
        if (Date.now() - item.timestamp > ttl) {
          cache.delete(key);
          return undefined;
        }
        return item.value;
      },
      has: (key: string): boolean => {
        const item = cache.get(key);
        if (!item) return false;
        if (Date.now() - item.timestamp > ttl) {
          cache.delete(key);
          return false;
        }
        return true;
      },
      clear: () => cache.clear(),
    };
  },
};

// Helper function for relative time
function getRelativeTimeString(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)} days ago`;
  if (diffInSeconds < 31536000) return `${Math.floor(diffInSeconds / 2592000)} months ago`;
  return `${Math.floor(diffInSeconds / 31536000)} years ago`;
}

// Export default
export default {
  logger,
  email: {
    sendEmail,
    sendEmailWithTemplate,
    sendBulkEmails,
    sendWelcomeEmail,
    sendEmailVerification,
    sendPasswordReset,
    sendBookingConfirmation,
    sendPaymentConfirmation,
    sendMaintenanceRequest,
    testEmailConfiguration,
    getEmailConfigurationInfo,
    emailTemplates,
  },
  fileUpload: {
    localUpload,
    memoryUpload,
    s3Upload,
    fileUploadConfig,
    validateFile,
    getFileExtension,
    isImageFile,
    isDocumentFile,
    generateThumbnail,
    cleanupOldFiles,
  },
  constants: VALIDATION_RULES,
  validation: validationSchemas,
  security: securityUtils,
  cache: cacheService,
  monitoring: monitoringService,
  utils,
};

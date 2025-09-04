import { logger } from './logger';

/**
 * Cache Utilities
 * 
 * This file provides comprehensive caching functionality including:
 * - In-memory caching with TTL support
 * - Redis caching (when available)
 * - Cache invalidation strategies
 * - Cache statistics and monitoring
 * - Fallback mechanisms
 */

// Cache configuration
const CACHE_CONFIG = {
  // Default TTL values (in seconds)
  DEFAULT_TTL: 300, // 5 minutes
  SHORT_TTL: 60, // 1 minute
  MEDIUM_TTL: 600, // 10 minutes
  LONG_TTL: 3600, // 1 hour
  VERY_LONG_TTL: 86400, // 24 hours
  
  // Memory cache settings
  MAX_MEMORY_ITEMS: 1000,
  MEMORY_CLEANUP_INTERVAL: 5 * 60 * 1000, // 5 minutes
  
  // Redis settings
  REDIS_ENABLED: process.env.REDIS_ENABLED === 'true',
  REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
  REDIS_HOST: process.env.REDIS_HOST || 'localhost',
  REDIS_PORT: parseInt(process.env.REDIS_PORT || '6379'),
  REDIS_PASSWORD: process.env.REDIS_PASSWORD,
  REDIS_DB: parseInt(process.env.REDIS_DB || '0'),
  REDIS_KEY_PREFIX: process.env.REDIS_KEY_PREFIX || 'rental:',
  
  // Cache invalidation
  INVALIDATION_PATTERNS: {
    USER: 'user:*',
    PROPERTY: 'property:*',
    BOOKING: 'booking:*',
    PAYMENT: 'payment:*',
    MAINTENANCE: 'maintenance:*',
    REVIEW: 'review:*',
    NOTIFICATION: 'notification:*',
    SEARCH: 'search:*',
    STATS: 'stats:*',
  },
} as const;

// Cache item interface
interface CacheItem<T = any> {
  value: T;
  timestamp: number;
  ttl: number;
  accessCount: number;
  lastAccessed: number;
}

// Cache statistics interface
interface CacheStats {
  totalItems: number;
  hitCount: number;
  missCount: number;
  hitRate: number;
  memoryUsage: number;
  lastCleanup: number;
}

// In-memory cache implementation
class MemoryCache {
  private cache = new Map<string, CacheItem>();
  private stats: CacheStats = {
    totalItems: 0,
    hitCount: 0,
    missCount: 0,
    hitRate: 0,
    memoryUsage: 0,
    lastCleanup: Date.now(),
  };

  constructor() {
    // Start cleanup interval
    setInterval(() => this.cleanup(), CACHE_CONFIG.MEMORY_CLEANUP_INTERVAL);
  }

  /**
   * Set a value in cache
   */
  set<T>(key: string, value: T, ttl: number = CACHE_CONFIG.DEFAULT_TTL): void {
    try {
      const item: CacheItem<T> = {
        value,
        timestamp: Date.now(),
        ttl: ttl * 1000, // Convert to milliseconds
        accessCount: 0,
        lastAccessed: Date.now(),
      };

      this.cache.set(key, item);
      this.stats.totalItems = this.cache.size;
      
      logger.debug('Cache item set', { key, ttl });
    } catch (error) {
      logger.error('Failed to set cache item', {
        error: error instanceof Error ? error.message : 'Unknown error',
        key,
      });
    }
  }

  /**
   * Get a value from cache
   */
  get<T>(key: string): T | null {
    try {
      const item = this.cache.get(key);
      
      if (!item) {
        this.stats.missCount++;
        this.updateHitRate();
        return null;
      }

      // Check if item is expired
      const now = Date.now();
      if (now - item.timestamp > item.ttl) {
        this.cache.delete(key);
        this.stats.missCount++;
        this.updateHitRate();
        this.stats.totalItems = this.cache.size;
        return null;
      }

      // Update access statistics
      item.accessCount++;
      item.lastAccessed = now;
      
      this.stats.hitCount++;
      this.updateHitRate();
      
      logger.debug('Cache hit', { key });
      return item.value;
    } catch (error) {
      logger.error('Failed to get cache item', {
        error: error instanceof Error ? error.message : 'Unknown error',
        key,
      });
      return null;
    }
  }

  /**
   * Check if key exists in cache
   */
  has(key: string): boolean {
    try {
      const item = this.cache.get(key);
      if (!item) return false;

      // Check if expired
      const now = Date.now();
      if (now - item.timestamp > item.ttl) {
        this.cache.delete(key);
        this.stats.totalItems = this.cache.size;
        return false;
      }

      return true;
    } catch (error) {
      logger.error('Failed to check cache key', {
        error: error instanceof Error ? error.message : 'Unknown error',
        key,
      });
      return false;
    }
  }

  /**
   * Delete a key from cache
   */
  delete(key: string): boolean {
    try {
      const deleted = this.cache.delete(key);
      if (deleted) {
        this.stats.totalItems = this.cache.size;
        logger.debug('Cache item deleted', { key });
      }
      return deleted;
    } catch (error) {
      logger.error('Failed to delete cache item', {
        error: error instanceof Error ? error.message : 'Unknown error',
        key,
      });
      return false;
    }
  }

  /**
   * Clear all cache
   */
  clear(): void {
    try {
      this.cache.clear();
      this.stats.totalItems = 0;
      this.stats.hitCount = 0;
      this.stats.missCount = 0;
      this.stats.hitRate = 0;
      
      logger.info('Memory cache cleared');
    } catch (error) {
      logger.error('Failed to clear cache', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    return { ...this.stats };
  }

  /**
   * Clean up expired items
   */
  private cleanup(): void {
    try {
      const now = Date.now();
      let cleanedCount = 0;

      for (const [key, item] of this.cache.entries()) {
        if (now - item.timestamp > item.ttl) {
          this.cache.delete(key);
          cleanedCount++;
        }
      }

      this.stats.totalItems = this.cache.size;
      this.stats.lastCleanup = now;

      if (cleanedCount > 0) {
        logger.info('Cache cleanup completed', { cleanedCount });
      }
    } catch (error) {
      logger.error('Failed to cleanup cache', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Update hit rate
   */
  private updateHitRate(): void {
    const total = this.stats.hitCount + this.stats.missCount;
    this.stats.hitRate = total > 0 ? this.stats.hitCount / total : 0;
  }
}

// Redis cache implementation
class RedisCache {
  private redis: any = null;
  private isConnected = false;

  constructor() {
    this.initializeRedis();
  }

  /**
   * Get connection status
   */
  public getConnectionStatus(): boolean {
    return this.isConnected;
  }

  /**
   * Get Redis client (for internal use)
   */
  public getRedisClient(): any {
    return this.redis;
  }

  /**
   * Initialize Redis connection
   */
  private async initializeRedis(): Promise<void> {
    try {
      if (!CACHE_CONFIG.REDIS_ENABLED) {
        logger.info('Redis caching disabled');
        return;
      }

      // Try to import Redis
      const Redis = require('ioredis');
      
      this.redis = new Redis({
        host: CACHE_CONFIG.REDIS_HOST,
        port: CACHE_CONFIG.REDIS_PORT,
        password: CACHE_CONFIG.REDIS_PASSWORD,
        db: CACHE_CONFIG.REDIS_DB,
        keyPrefix: CACHE_CONFIG.REDIS_KEY_PREFIX,
        retryDelayOnFailover: 100,
        maxRetriesPerRequest: 3,
        lazyConnect: true,
      });

      this.redis.on('connect', () => {
        this.isConnected = true;
        logger.info('Redis connected successfully');
      });

      this.redis.on('error', (error: Error) => {
        this.isConnected = false;
        logger.error('Redis connection error', {
          error: error.message,
        });
      });

      this.redis.on('close', () => {
        this.isConnected = false;
        logger.warn('Redis connection closed');
      });

      // Connect to Redis
      await this.redis.connect();
    } catch (error) {
      logger.warn('Redis not available, falling back to memory cache', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      this.redis = null;
    }
  }

  /**
   * Set a value in Redis cache
   */
  async set<T>(key: string, value: T, ttl: number = CACHE_CONFIG.DEFAULT_TTL): Promise<void> {
    try {
      if (!this.isConnected || !this.redis) {
        throw new Error('Redis not connected');
      }

      const serializedValue = JSON.stringify(value);
      await this.redis.setex(key, ttl, serializedValue);
      
      logger.debug('Redis cache item set', { key, ttl });
    } catch (error) {
      logger.error('Failed to set Redis cache item', {
        error: error instanceof Error ? error.message : 'Unknown error',
        key,
      });
      throw error;
    }
  }

  /**
   * Get a value from Redis cache
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      if (!this.isConnected || !this.redis) {
        throw new Error('Redis not connected');
      }

      const value = await this.redis.get(key);
      if (!value) {
        return null;
      }

      const parsedValue = JSON.parse(value);
      logger.debug('Redis cache hit', { key });
      return parsedValue;
    } catch (error) {
      logger.error('Failed to get Redis cache item', {
        error: error instanceof Error ? error.message : 'Unknown error',
        key,
      });
      return null;
    }
  }

  /**
   * Check if key exists in Redis cache
   */
  async has(key: string): Promise<boolean> {
    try {
      if (!this.isConnected || !this.redis) {
        throw new Error('Redis not connected');
      }

      const exists = await this.redis.exists(key);
      return exists === 1;
    } catch (error) {
      logger.error('Failed to check Redis cache key', {
        error: error instanceof Error ? error.message : 'Unknown error',
        key,
      });
      return false;
    }
  }

  /**
   * Delete a key from Redis cache
   */
  async delete(key: string): Promise<boolean> {
    try {
      if (!this.isConnected || !this.redis) {
        throw new Error('Redis not connected');
      }

      const deleted = await this.redis.del(key);
      if (deleted > 0) {
        logger.debug('Redis cache item deleted', { key });
        return true;
      }
      return false;
    } catch (error) {
      logger.error('Failed to delete Redis cache item', {
        error: error instanceof Error ? error.message : 'Unknown error',
        key,
      });
      return false;
    }
  }

  /**
   * Clear all cache
   */
  async clear(): Promise<void> {
    try {
      if (!this.isConnected || !this.redis) {
        throw new Error('Redis not connected');
      }

      const keys = await this.redis.keys('*');
      if (keys.length > 0) {
        await this.redis.del(...keys);
        logger.info('Redis cache cleared', { keyCount: keys.length });
      }
    } catch (error) {
      logger.error('Failed to clear Redis cache', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Get Redis info
   */
  async getInfo(): Promise<any> {
    try {
      if (!this.isConnected || !this.redis) {
        throw new Error('Redis not connected');
      }

      return await this.redis.info();
    } catch (error) {
      logger.error('Failed to get Redis info', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return null;
    }
  }

  /**
   * Close Redis connection
   */
  async close(): Promise<void> {
    try {
      if (this.redis) {
        await this.redis.quit();
        this.isConnected = false;
        logger.info('Redis connection closed');
      }
    } catch (error) {
      logger.error('Failed to close Redis connection', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  public async checkConnection(): Promise<boolean> {
    try {
      if (this.redis) {
        await this.redis.ping();
        return true;
      }
      return false;
    } catch (error) {
      logger.error('Cache connection check failed:', error);
      return false;
    }
  }
}

// Main cache service
export class CacheService {
  private memoryCache: MemoryCache;
  private redisCache: RedisCache;
  private useRedis: boolean;

  constructor() {
    this.memoryCache = new MemoryCache();
    this.redisCache = new RedisCache();
    this.useRedis = CACHE_CONFIG.REDIS_ENABLED;
  }

  /**
   * Connect to cache services
   */
  async connect(): Promise<void> {
    try {
      // Redis is already initialized in the RedisCache constructor
      // This method is provided for API consistency with other services
      logger.info('Cache service initialized');
    } catch (error) {
      logger.error('Failed to initialize cache service', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Set a value in cache
   */
  async set<T>(key: string, value: T, ttl: number = CACHE_CONFIG.DEFAULT_TTL): Promise<void> {
    try {
      // Try Redis first if available
      if (this.useRedis) {
        try {
          await this.redisCache.set(key, value, ttl);
          return;
        } catch (error) {
          logger.warn('Redis set failed, falling back to memory cache', {
            error: error instanceof Error ? error.message : 'Unknown error',
            key,
          });
        }
      }

      // Fallback to memory cache
      this.memoryCache.set(key, value, ttl);
    } catch (error) {
      logger.error('Failed to set cache item', {
        error: error instanceof Error ? error.message : 'Unknown error',
        key,
      });
    }
  }

  /**
   * Get a value from cache
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      // Try Redis first if available
      if (this.useRedis) {
        try {
          const value = await this.redisCache.get<T>(key);
          if (value !== null) {
            return value;
          }
        } catch (error) {
          logger.warn('Redis get failed, falling back to memory cache', {
            error: error instanceof Error ? error.message : 'Unknown error',
            key,
          });
        }
      }

      // Fallback to memory cache
      return this.memoryCache.get<T>(key);
    } catch (error) {
      logger.error('Failed to get cache item', {
        error: error instanceof Error ? error.message : 'Unknown error',
        key,
      });
      return null;
    }
  }

  /**
   * Check if key exists in cache
   */
  async has(key: string): Promise<boolean> {
    try {
      // Try Redis first if available
      if (this.useRedis) {
        try {
          return await this.redisCache.has(key);
        } catch (error) {
          logger.warn('Redis has check failed, falling back to memory cache', {
            error: error instanceof Error ? error.message : 'Unknown error',
            key,
          });
        }
      }

      // Fallback to memory cache
      return this.memoryCache.has(key);
    } catch (error) {
      logger.error('Failed to check cache key', {
        error: error instanceof Error ? error.message : 'Unknown error',
        key,
      });
      return false;
    }
  }

  /**
   * Delete a key from cache
   */
  async delete(key: string): Promise<boolean> {
    try {
      let deleted = false;

      // Try Redis first if available
      if (this.useRedis) {
        try {
          deleted = await this.redisCache.delete(key) || deleted;
        } catch (error) {
          logger.warn('Redis delete failed, falling back to memory cache', {
            error: error instanceof Error ? error.message : 'Unknown error',
            key,
          });
        }
      }

      // Also delete from memory cache
      deleted = this.memoryCache.delete(key) || deleted;

      return deleted;
    } catch (error) {
      logger.error('Failed to delete cache item', {
        error: error instanceof Error ? error.message : 'Unknown error',
        key,
      });
      return false;
    }
  }

  /**
   * Clear all cache
   */
  async clear(): Promise<void> {
    try {
      // Clear both caches
      if (this.useRedis) {
        try {
          await this.redisCache.clear();
        } catch (error) {
          logger.warn('Redis clear failed', {
            error: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      }

      this.memoryCache.clear();
      logger.info('All cache cleared');
    } catch (error) {
      logger.error('Failed to clear cache', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Invalidate cache by pattern
   */
  async invalidatePattern(pattern: string): Promise<void> {
    try {
      if (this.useRedis) {
        try {
          // Redis pattern invalidation
          const redisClient = this.redisCache.getRedisClient();
          if (redisClient) {
            const keys = await redisClient.keys(pattern);
            if (keys && keys.length > 0) {
              await redisClient.del(...keys);
              logger.info('Redis cache invalidated by pattern', { pattern, keyCount: keys.length });
            }
          }
        } catch (error) {
          logger.warn('Redis pattern invalidation failed', {
            error: error instanceof Error ? error.message : 'Unknown error',
            pattern,
          });
        }
      }

      // Memory cache doesn't support pattern invalidation efficiently
      // We'll clear it entirely for now
      this.memoryCache.clear();
      logger.info('Memory cache cleared due to pattern invalidation', { pattern });
    } catch (error) {
      logger.error('Failed to invalidate cache pattern', {
        error: error instanceof Error ? error.message : 'Unknown error',
        pattern,
      });
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): { memory: CacheStats; redis: any } {
    return {
      memory: this.memoryCache.getStats(),
      redis: this.useRedis ? this.redisCache.getInfo() : null,
    };
  }

  /**
   * Close cache connections
   */
  async close(): Promise<void> {
    try {
      if (this.useRedis) {
        await this.redisCache.close();
      }
      logger.info('Cache service closed');
    } catch (error) {
      logger.error('Failed to close cache service', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Check cache connection
   */
  public async checkConnection(): Promise<boolean> {
    try {
      if (this.useRedis) {
        return this.redisCache.getConnectionStatus();
      }
      return true; // Memory cache is always available
    } catch (error) {
      logger.error('Cache connection check failed:', error);
      return false;
    }
  }
}

// Cache decorator for methods
export function Cache(ttl: number = CACHE_CONFIG.DEFAULT_TTL, keyPrefix?: string) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const cacheService = new CacheService();
      const cacheKey = keyPrefix 
        ? `${keyPrefix}:${propertyName}:${JSON.stringify(args)}`
        : `${target.constructor.name}:${propertyName}:${JSON.stringify(args)}`;

      try {
        // Try to get from cache first
        const cachedValue = await cacheService.get(cacheKey);
        if (cachedValue !== null) {
          return cachedValue;
        }

        // Execute method and cache result
        const result = await method.apply(this, args);
        await cacheService.set(cacheKey, result, ttl);
        
        return result;
      } catch (error) {
        logger.error('Cache decorator error', {
          error: error instanceof Error ? error.message : 'Unknown error',
          method: propertyName,
          cacheKey,
        });
        // Fallback to original method
        return method.apply(this, args);
      } finally {
        await cacheService.close();
      }
    };
  };
}

// Cache utility functions
export const cacheUtils = {
  // TTL constants
  TTL: {
    SHORT: CACHE_CONFIG.SHORT_TTL,
    DEFAULT: CACHE_CONFIG.DEFAULT_TTL,
    MEDIUM: CACHE_CONFIG.MEDIUM_TTL,
    LONG: CACHE_CONFIG.LONG_TTL,
    VERY_LONG: CACHE_CONFIG.VERY_LONG_TTL,
  },

  // Invalidation patterns
  PATTERNS: CACHE_CONFIG.INVALIDATION_PATTERNS,

  // Generate cache key
  generateKey: (prefix: string, ...parts: any[]): string => {
    return `${prefix}:${parts.map(part => 
      typeof part === 'object' ? JSON.stringify(part) : String(part)
    ).join(':')}`;
  },

  // Generate cache key for user
  userKey: (userId: string, suffix?: string): string => {
    return suffix ? `user:${userId}:${suffix}` : `user:${userId}`;
  },

  // Generate cache key for property
  propertyKey: (propertyId: string, suffix?: string): string => {
    return suffix ? `property:${propertyId}:${suffix}` : `property:${propertyId}`;
  },

  // Generate cache key for search
  searchKey: (query: string, filters: any): string => {
    const filterHash = JSON.stringify(filters);
    return `search:${query}:${filterHash}`;
  },
};

// Export cache service instance
export const cacheService = new CacheService();

// Export configuration
export { CACHE_CONFIG };

// Export default
export default cacheService;

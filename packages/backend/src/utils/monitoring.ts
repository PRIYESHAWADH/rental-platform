import { logger } from './logger';
import { performance } from 'perf_hooks';

/**
 * Monitoring Utilities
 * 
 * This file provides comprehensive monitoring functionality including:
 * - Performance monitoring
 * - Metrics collection
 * - Health checks
 * - System monitoring
 * - Alerting
 * - Performance profiling
 */

// Monitoring configuration
const MONITORING_CONFIG = {
  // Performance monitoring
  ENABLE_PERFORMANCE_MONITORING: process.env.ENABLE_PERFORMANCE_MONITORING === 'true',
  PERFORMANCE_THRESHOLD_MS: parseInt(process.env.PERFORMANCE_THRESHOLD_MS || '1000'),
  
  // Metrics collection
  ENABLE_METRICS: process.env.ENABLE_METRICS === 'true',
  METRICS_INTERVAL: parseInt(process.env.METRICS_INTERVAL || '60000'), // 1 minute
  
  // Health checks
  ENABLE_HEALTH_CHECKS: process.env.ENABLE_HEALTH_CHECKS === 'true',
  HEALTH_CHECK_INTERVAL: parseInt(process.env.HEALTH_CHECK_INTERVAL || '30000'), // 30 seconds
  
  // System monitoring
  ENABLE_SYSTEM_MONITORING: process.env.ENABLE_SYSTEM_MONITORING === 'true',
  SYSTEM_MONITORING_INTERVAL: parseInt(process.env.SYSTEM_MONITORING_INTERVAL || '60000'), // 1 minute
  
  // Alerting
  ENABLE_ALERTING: process.env.ENABLE_ALERTING === 'true',
  ALERT_THRESHOLD: parseInt(process.env.ALERT_THRESHOLD || '5'), // 5 consecutive failures
  
  // Memory thresholds
  MEMORY_WARNING_THRESHOLD: 0.8, // 80%
  MEMORY_CRITICAL_THRESHOLD: 0.9, // 90%
  
  // CPU thresholds
  CPU_WARNING_THRESHOLD: 0.7, // 70%
  CPU_CRITICAL_THRESHOLD: 0.9, // 90%
} as const;

// Performance metrics interface
interface PerformanceMetrics {
  operation: string;
  duration: number;
  timestamp: number;
  metadata?: Record<string, any>;
}

// System metrics interface
interface SystemMetrics {
  timestamp: number;
  memory: {
    used: number;
    total: number;
    percentage: number;
  };
  cpu: {
    usage: number;
    loadAverage: number[];
  };
  uptime: number;
  processId: number;
  nodeVersion: string;
  platform: string;
}

// Health check result interface
interface HealthCheckResult {
  service: string;
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: number;
  responseTime: number;
  error?: string;
  details?: Record<string, any>;
}

// Alert interface
interface Alert {
  id: string;
  type: 'warning' | 'critical' | 'error';
  message: string;
  timestamp: number;
  service: string;
  metadata?: Record<string, any>;
  acknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: number;
}

// Performance monitoring class
export class PerformanceMonitor {
  private metrics: PerformanceMetrics[] = [];
  private maxMetrics = 1000;

  /**
   * Start performance monitoring for an operation
   */
  startOperation(operation: string): () => void {
    if (!MONITORING_CONFIG.ENABLE_PERFORMANCE_MONITORING) {
      return () => {}; // No-op if disabled
    }

    const startTime = performance.now();
    
    return () => {
      this.endOperation(operation, startTime);
    };
  }

  /**
   * End performance monitoring for an operation
   */
  private endOperation(operation: string, startTime: number): void {
    const endTime = performance.now();
    const duration = endTime - startTime;

    const metric: PerformanceMetrics = {
      operation,
      duration,
      timestamp: Date.now(),
    };

    this.metrics.push(metric);

    // Check if duration exceeds threshold
    if (duration > MONITORING_CONFIG.PERFORMANCE_THRESHOLD_MS) {
      logger.warn('Performance threshold exceeded', {
        operation,
        duration: `${duration.toFixed(2)}ms`,
        threshold: `${MONITORING_CONFIG.PERFORMANCE_THRESHOLD_MS}ms`,
      });
    }

    // Limit metrics array size
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics);
    }
  }

  /**
   * Get performance metrics
   */
  getMetrics(): PerformanceMetrics[] {
    return [...this.metrics];
  }

  /**
   * Get performance statistics
   */
  getStatistics(): {
    totalOperations: number;
    averageDuration: number;
    minDuration: number;
    maxDuration: number;
    slowOperations: PerformanceMetrics[];
  } {
    if (this.metrics.length === 0) {
      return {
        totalOperations: 0,
        averageDuration: 0,
        minDuration: 0,
        maxDuration: 0,
        slowOperations: [],
      };
    }

    const durations = this.metrics.map(m => m.duration);
    const averageDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
    const minDuration = Math.min(...durations);
    const maxDuration = Math.max(...durations);
    const slowOperations = this.metrics.filter(m => m.duration > MONITORING_CONFIG.PERFORMANCE_THRESHOLD_MS);

    return {
      totalOperations: this.metrics.length,
      averageDuration,
      minDuration,
      maxDuration,
      slowOperations,
    };
  }

  /**
   * Clear metrics
   */
  clearMetrics(): void {
    this.metrics = [];
    logger.info('Performance metrics cleared');
  }
}

// System monitoring class
export class SystemMonitor {
  private metrics: SystemMetrics[] = [];
  private maxMetrics = 100;
  private intervalId?: NodeJS.Timeout;

  constructor() {
    if (MONITORING_CONFIG.ENABLE_SYSTEM_MONITORING) {
      this.startMonitoring();
    }
  }

  /**
   * Start system monitoring
   */
  private startMonitoring(): void {
    this.intervalId = setInterval(() => {
      this.collectMetrics();
    }, MONITORING_CONFIG.SYSTEM_MONITORING_INTERVAL);

    logger.info('System monitoring started');
  }

  /**
   * Stop system monitoring
   */
  stopMonitoring(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
      logger.info('System monitoring stopped');
    }
  }

  /**
   * Collect system metrics
   */
  private collectMetrics(): void {
    try {
      const memoryUsage = process.memoryUsage();
      const totalMemory = require('os').totalmem();
      const usedMemory = totalMemory - require('os').freemem();
      const memoryPercentage = usedMemory / totalMemory;

      const cpuUsage = process.cpuUsage();
      const loadAverage = require('os').loadavg();

      const metric: SystemMetrics = {
        timestamp: Date.now(),
        memory: {
          used: usedMemory,
          total: totalMemory,
          percentage: memoryPercentage,
        },
        cpu: {
          usage: (cpuUsage.user + cpuUsage.system) / 1000000, // Convert to seconds
          loadAverage,
        },
        uptime: process.uptime(),
        processId: process.pid,
        nodeVersion: process.version,
        platform: process.platform,
      };

      this.metrics.push(metric);

      // Limit metrics array size
      if (this.metrics.length > this.maxMetrics) {
        this.metrics = this.metrics.slice(-this.maxMetrics);
      }

      // Check thresholds and generate alerts
      this.checkThresholds(metric);

    } catch (error) {
      logger.error('Failed to collect system metrics', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Check system thresholds
   */
  private checkThresholds(metric: SystemMetrics): void {
    // Memory threshold checks
    if (metric.memory.percentage > MONITORING_CONFIG.MEMORY_CRITICAL_THRESHOLD) {
      this.generateAlert('critical', 'Memory usage critical', {
        service: 'system',
        memoryUsage: `${(metric.memory.percentage * 100).toFixed(2)}%`,
        threshold: `${(MONITORING_CONFIG.MEMORY_CRITICAL_THRESHOLD * 100).toFixed(2)}%`,
      });
    } else if (metric.memory.percentage > MONITORING_CONFIG.MEMORY_WARNING_THRESHOLD) {
      this.generateAlert('warning', 'Memory usage high', {
        service: 'system',
        memoryUsage: `${(metric.memory.percentage * 100).toFixed(2)}%`,
        threshold: `${(MONITORING_CONFIG.MEMORY_WARNING_THRESHOLD * 100).toFixed(2)}%`,
      });
    }

    // CPU threshold checks
    if (metric.cpu.loadAverage[0] > MONITORING_CONFIG.CPU_CRITICAL_THRESHOLD) {
      this.generateAlert('critical', 'CPU load critical', {
        service: 'system',
        cpuLoad: metric.cpu.loadAverage[0].toFixed(2),
        threshold: MONITORING_CONFIG.CPU_CRITICAL_THRESHOLD.toFixed(2),
      });
    } else if (metric.cpu.loadAverage[0] > MONITORING_CONFIG.CPU_WARNING_THRESHOLD) {
      this.generateAlert('warning', 'CPU load high', {
        service: 'system',
        cpuLoad: metric.cpu.loadAverage[0].toFixed(2),
        threshold: MONITORING_CONFIG.CPU_WARNING_THRESHOLD.toFixed(2),
      });
    }
  }

  /**
   * Generate alert
   */
  public generateAlert(type: 'warning' | 'critical' | 'error', message: string, metadata?: Record<string, any>): void {
    if (!MONITORING_CONFIG.ENABLE_ALERTING) return;

    const alert: Alert = {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      message,
      timestamp: Date.now(),
      service: 'system',
      metadata,
      acknowledged: false,
    };

    logger.warn('System alert generated', alert);
    
    // Here you would typically send the alert to your alerting system
    // For now, we'll just log it
  }

  /**
   * Get system metrics
   */
  getMetrics(): SystemMetrics[] {
    return [...this.metrics];
  }

  /**
   * Get current system status
   */
  getCurrentStatus(): SystemMetrics | null {
    return this.metrics.length > 0 ? this.metrics[this.metrics.length - 1] : null;
  }

  /**
   * Get system health score
   */
  getHealthScore(): number {
    if (this.metrics.length === 0) return 100;

    const current = this.metrics[this.metrics.length - 1];
    let score = 100;

    // Deduct points for high memory usage
    if (current.memory.percentage > MONITORING_CONFIG.MEMORY_CRITICAL_THRESHOLD) {
      score -= 30;
    } else if (current.memory.percentage > MONITORING_CONFIG.MEMORY_WARNING_THRESHOLD) {
      score -= 15;
    }

    // Deduct points for high CPU load
    if (current.cpu.loadAverage[0] > MONITORING_CONFIG.CPU_CRITICAL_THRESHOLD) {
      score -= 30;
    } else if (current.cpu.loadAverage[0] > MONITORING_CONFIG.CPU_WARNING_THRESHOLD) {
      score -= 15;
    }

    return Math.max(0, score);
  }
}

// Health checker class
export class HealthChecker {
  private healthChecks: Map<string, () => Promise<HealthCheckResult>> = new Map();
  private results: HealthCheckResult[] = [];
  private maxResults = 100;
  private intervalId?: NodeJS.Timeout;

  constructor() {
    if (MONITORING_CONFIG.ENABLE_HEALTH_CHECKS) {
      this.startHealthChecks();
    }
  }

  /**
   * Register a health check
   */
  registerHealthCheck(name: string, check: () => Promise<HealthCheckResult>): void {
    this.healthChecks.set(name, check);
    logger.info('Health check registered', { name });
  }

  /**
   * Start health checks
   */
  private startHealthChecks(): void {
    this.intervalId = setInterval(async () => {
      await this.runHealthChecks();
    }, MONITORING_CONFIG.HEALTH_CHECK_INTERVAL);

    logger.info('Health checks started');
  }

  /**
   * Stop health checks
   */
  stopHealthChecks(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
      logger.info('Health checks stopped');
    }
  }

  /**
   * Run all health checks
   */
  async runHealthChecks(): Promise<HealthCheckResult[]> {
    const results: HealthCheckResult[] = [];

    for (const [name, check] of this.healthChecks) {
      const startTime = performance.now();
      
      try {
        const result = await check();
        result.responseTime = performance.now() - startTime;
        results.push(result);
      } catch (error) {
        const result: HealthCheckResult = {
          service: name,
          status: 'unhealthy',
          timestamp: Date.now(),
          responseTime: performance.now() - startTime,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
        results.push(result);
      }
    }

    this.results.push(...results);

    // Limit results array size
    if (this.results.length > this.maxResults) {
      this.results = this.results.slice(-this.maxResults);
    }

    return results;
  }

  /**
   * Get health check results
   */
  getResults(): HealthCheckResult[] {
    return [...this.results];
  }

  /**
   * Get overall health status
   */
  getOverallHealth(): 'healthy' | 'unhealthy' | 'degraded' {
    if (this.results.length === 0) return 'healthy';

    const recentResults = this.results.slice(-this.healthChecks.size);
    const unhealthyCount = recentResults.filter(r => r.status === 'unhealthy').length;
    const degradedCount = recentResults.filter(r => r.status === 'degraded').length;

    if (unhealthyCount > 0) return 'unhealthy';
    if (degradedCount > 0) return 'degraded';
    return 'healthy';
  }

  /**
   * Get health check statistics
   */
  getStatistics(): {
    totalChecks: number;
    healthyCount: number;
    unhealthyCount: number;
    degradedCount: number;
    averageResponseTime: number;
  } {
    if (this.results.length === 0) {
      return {
        totalChecks: 0,
        healthyCount: 0,
        unhealthyCount: 0,
        degradedCount: 0,
        averageResponseTime: 0,
      };
    }

    const healthyCount = this.results.filter(r => r.status === 'healthy').length;
    const unhealthyCount = this.results.filter(r => r.status === 'unhealthy').length;
    const degradedCount = this.results.filter(r => r.status === 'degraded').length;
    const responseTimes = this.results.map(r => r.responseTime);
    const averageResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;

    return {
      totalChecks: this.results.length,
      healthyCount,
      unhealthyCount,
      degradedCount,
      averageResponseTime,
    };
  }
}

// Metrics collector class
export class MetricsCollector {
  private metrics: Map<string, number> = new Map();
  private counters: Map<string, number> = new Map();
  private histograms: Map<string, number[]> = new Map();
  private intervalId?: NodeJS.Timeout;

  constructor() {
    if (MONITORING_CONFIG.ENABLE_METRICS) {
      this.startCollection();
    }
  }

  /**
   * Start metrics collection
   */
  private startCollection(): void {
    this.intervalId = setInterval(() => {
      this.collectMetrics();
    }, MONITORING_CONFIG.METRICS_INTERVAL);

    logger.info('Metrics collection started');
  }

  /**
   * Stop metrics collection
   */
  stopCollection(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
      logger.info('Metrics collection stopped');
    }
  }

  /**
   * Increment a counter
   */
  incrementCounter(name: string, value: number = 1): void {
    const current = this.counters.get(name) || 0;
    this.counters.set(name, current + value);
  }

  /**
   * Set a metric value
   */
  setMetric(name: string, value: number): void {
    this.metrics.set(name, value);
  }

  /**
   * Record a value in a histogram
   */
  recordHistogram(name: string, value: number): void {
    if (!this.histograms.has(name)) {
      this.histograms.set(name, []);
    }
    this.histograms.get(name)!.push(value);
  }

  /**
   * Collect all metrics
   */
  private collectMetrics(): void {
    try {
      const timestamp = Date.now();
      const collectedMetrics = {
        timestamp,
        metrics: Object.fromEntries(this.metrics),
        counters: Object.fromEntries(this.counters),
        histograms: Object.fromEntries(this.histograms),
      };

      logger.debug('Metrics collected', collectedMetrics);

      // Here you would typically send metrics to your monitoring system
      // For now, we'll just log them

      // Reset counters after collection
      this.counters.clear();

    } catch (error) {
      logger.error('Failed to collect metrics', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  /**
   * Get all metrics
   */
  getAllMetrics(): {
    metrics: Record<string, number>;
    counters: Record<string, number>;
    histograms: Record<string, number[]>;
  } {
    return {
      metrics: Object.fromEntries(this.metrics),
      counters: Object.fromEntries(this.counters),
      histograms: Object.fromEntries(this.histograms),
    };
  }

  /**
   * Get histogram statistics
   */
  getHistogramStats(name: string): {
    count: number;
    min: number;
    max: number;
    mean: number;
    median: number;
    p95: number;
    p99: number;
  } | null {
    const values = this.histograms.get(name);
    if (!values || values.length === 0) return null;

    const sorted = [...values].sort((a, b) => a - b);
    const count = values.length;
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    const mean = values.reduce((a, b) => a + b, 0) / count;
    const median = sorted[Math.floor(count / 2)];
    const p95 = sorted[Math.floor(count * 0.95)];
    const p99 = sorted[Math.floor(count * 0.99)];

    return { count, min, max, mean, median, p95, p99 };
  }
}

// Performance decorator
export function Monitor(operation?: string) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    const operationName = operation || `${target.constructor.name}.${propertyName}`;

    descriptor.value = async function (...args: any[]) {
      const performanceMonitor = new PerformanceMonitor();
      const endOperation = performanceMonitor.startOperation(operationName);

      try {
        const result = await method.apply(this, args);
        return result;
      } finally {
        endOperation();
      }
    };
  };
}

// Main monitoring service
export class MonitoringService {
  private performanceMonitor: PerformanceMonitor;
  private systemMonitor: SystemMonitor;
  private healthChecker: HealthChecker;
  private metricsCollector: MetricsCollector;
  private rateLimitViolations: Map<string, { count: number, urls: Set<string>, lastViolation: number }> = new Map();

  constructor() {
    this.performanceMonitor = new PerformanceMonitor();
    this.systemMonitor = new SystemMonitor();
    this.healthChecker = new HealthChecker();
    this.metricsCollector = new MetricsCollector();

    // Register default health checks
    this.registerDefaultHealthChecks();
  }
  
  /**
   * Start all monitoring services
   */
  start(): void {
    logger.info('Starting all monitoring services');
    // System monitoring and health checks are started in their respective constructors
    // if the corresponding config flags are enabled
    
    // Initialize any additional monitoring here
    
    logger.info('All monitoring services started');
  }

  /**
   * Register default health checks
   */
  private registerDefaultHealthChecks(): void {
    // Database health check
    this.healthChecker.registerHealthCheck('database', async () => {
      try {
        // This would check your database connection
        // For now, we'll simulate a successful check
        return {
          service: 'database',
          status: 'healthy',
          timestamp: Date.now(),
          responseTime: 0,
          details: { connection: 'active' },
        };
      } catch (error) {
        return {
          service: 'database',
          status: 'unhealthy',
          timestamp: Date.now(),
          responseTime: 0,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
    });

    // Memory health check
    this.healthChecker.registerHealthCheck('memory', async () => {
      try {
        const memoryUsage = process.memoryUsage();
        const totalMemory = require('os').totalmem();
        const usedMemory = totalMemory - require('os').freemem();
        const memoryPercentage = usedMemory / totalMemory;

        let status: 'healthy' | 'unhealthy' | 'degraded' = 'healthy';
        if (memoryPercentage > MONITORING_CONFIG.MEMORY_CRITICAL_THRESHOLD) {
          status = 'unhealthy';
        } else if (memoryPercentage > MONITORING_CONFIG.MEMORY_WARNING_THRESHOLD) {
          status = 'degraded';
        }

        return {
          service: 'memory',
          status,
          timestamp: Date.now(),
          responseTime: 0,
          details: {
            used: usedMemory,
            total: totalMemory,
            percentage: memoryPercentage,
          },
        };
      } catch (error) {
        return {
          service: 'memory',
          status: 'unhealthy',
          timestamp: Date.now(),
          responseTime: 0,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      }
    });
  }

  /**
   * Get monitoring status
   */
  getStatus(): {
    performance: any;
    system: any;
    health: any;
    metrics: any;
  } {
    return {
      performance: this.performanceMonitor.getStatistics(),
      system: {
        current: this.systemMonitor.getCurrentStatus(),
        healthScore: this.systemMonitor.getHealthScore(),
      },
      health: {
        overall: this.healthChecker.getOverallHealth(),
        statistics: this.healthChecker.getStatistics(),
        recent: this.healthChecker.getResults().slice(-5),
      },
      metrics: this.metricsCollector.getAllMetrics(),
    };
  }

  /**
   * Record rate limit violation
   * Tracks and monitors rate limit violations for security analysis
   */
  recordRateLimitViolation(ip: string, userId?: string, url?: string): void {
    try {
      const identifier = userId ? `user:${userId}` : `ip:${ip}`;
      const now = Date.now();
      
      // Get or create violation record
      if (!this.rateLimitViolations.has(identifier)) {
        this.rateLimitViolations.set(identifier, {
          count: 0,
          urls: new Set(),
          lastViolation: now
        });
      }
      
      const record = this.rateLimitViolations.get(identifier)!;
      record.count++;
      record.lastViolation = now;
      if (url) record.urls.add(url);
      
      // Log violation
      logger.warn('Rate limit violation recorded', {
        identifier,
        count: record.count,
        urls: Array.from(record.urls),
        timestamp: new Date(now).toISOString()
      });
      
      // Increment counter in metrics collector
      this.metricsCollector.incrementCounter('rate_limit_violations');
      
      // Generate alert if threshold exceeded
      if (record.count >= MONITORING_CONFIG.ALERT_THRESHOLD) {
        this.systemMonitor.generateAlert('warning', 'Rate limit violations threshold exceeded', {
          identifier,
          count: record.count,
          urls: Array.from(record.urls),
          lastViolation: new Date(record.lastViolation).toISOString()
        });
      }
    } catch (error) {
      logger.error('Failed to record rate limit violation', {
        error: error instanceof Error ? error.message : 'Unknown error',
        ip,
        userId
      });
    }
  }
  
  /**
   * Record security event
   * Tracks and monitors security-related events for threat analysis
   */
  recordSecurityEvent(eventType: string, source: string, url?: string, metadata?: Record<string, any>): void {
    try {
      const now = Date.now();
      
      // Log security event
      logger.warn('Security event recorded', {
        eventType,
        source,
        url,
        metadata,
        timestamp: new Date(now).toISOString()
      });
      
      // Increment counter in metrics collector
      this.metricsCollector.incrementCounter(`security_events_${eventType}`);
      this.metricsCollector.incrementCounter('security_events_total');
      
      // Generate alert for security events
      this.systemMonitor.generateAlert('warning', `Security event: ${eventType}`, {
        eventType,
        source,
        url,
        metadata,
        timestamp: new Date(now).toISOString()
      });
      
    } catch (error) {
      logger.error('Failed to record security event', {
        error: error instanceof Error ? error.message : 'Unknown error',
        eventType,
        source
      });
    }
  }
  
  /**
   * Get rate limit violations
   */
  getRateLimitViolations(): Array<{
    identifier: string;
    count: number;
    urls: string[];
    lastViolation: number;
  }> {
    return Array.from(this.rateLimitViolations.entries()).map(([identifier, data]) => ({
      identifier,
      count: data.count,
      urls: Array.from(data.urls),
      lastViolation: data.lastViolation
    }));
  }
  
  /**
   * Get system metrics
   * Returns current system metrics for health checks and monitoring
   */
  getSystemMetrics(): {
    memory: { used: number; total: number; percentage: number };
    cpu: { usage: number; loadAverage: number[] };
    uptime: number;
    healthScore: number;
  } {
    const currentStatus = this.systemMonitor.getCurrentStatus();
    
    if (!currentStatus) {
      // Return default values if no metrics are available
      return {
        memory: { used: 0, total: 0, percentage: 0 },
        cpu: { usage: 0, loadAverage: [0, 0, 0] },
        uptime: process.uptime(),
        healthScore: 100
      };
    }
    
    return {
      memory: currentStatus.memory,
      cpu: currentStatus.cpu,
      uptime: currentStatus.uptime,
      healthScore: this.systemMonitor.getHealthScore()
    };
  }

  /**
   * Record request
   * Tracks and monitors API requests for performance and security analysis
   */
  recordRequest(method: string, path: string, ip: string): void {
    try {
      // Increment request counter in metrics collector
      this.metricsCollector.incrementCounter('requests_total');
      this.metricsCollector.incrementCounter(`requests_${method.toLowerCase()}`);
      
      // Track path-specific metrics
      const pathKey = path.startsWith('/') ? path.substring(1).replace(/\//g, '_') : path.replace(/\//g, '_');
      if (pathKey) {
        this.metricsCollector.incrementCounter(`path_${pathKey}`);
      }
      
      // Log request at debug level
      logger.debug('Request recorded', {
        method,
        path,
        ip,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error('Failed to record request', {
        error: error instanceof Error ? error.message : 'Unknown error',
        method,
        path
      });
    }
  }

  /**
   * Stop all monitoring
   */
  stop(): void {
    this.systemMonitor.stopMonitoring();
    this.healthChecker.stopHealthChecks();
    this.metricsCollector.stopCollection();
    logger.info('All monitoring stopped');
  }
}

// Export monitoring service instance
export const monitoringService = new MonitoringService();

// Export default
export default monitoringService;

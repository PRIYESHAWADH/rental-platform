import winston from 'winston';
import path from 'path';

/**
 * Logger Configuration
 * 
 * This utility provides centralized logging functionality using Winston.
 * It supports multiple log levels, file rotation, and different output formats.
 */

// Define log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Define colors for each level
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white',
};

// Tell winston that you want to link the colors
winston.addColors(colors);

// Define which level to log based on environment
const level = () => {
  const env = process.env.NODE_ENV || 'development';
  const isDevelopment = env === 'development';
  return isDevelopment ? 'debug' : 'warn';
};

// Define different log formats
const format = winston.format.combine(
  // Add timestamp
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  // Add colors
  winston.format.colorize({ all: true }),
  // Define format of the message showing the timestamp, the level and the message
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`,
  ),
);

// Define which transports the logger must use to print out messages
const transports = [
  // Console transport
  new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    ),
  }),
  
  // File transport for errors
  new winston.transports.File({
    filename: path.join('logs', 'error.log'),
    level: 'error',
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    ),
  }),
  
  // File transport for all logs
  new winston.transports.File({
    filename: path.join('logs', 'combined.log'),
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.json()
    ),
  }),
];

// Create the logger instance
const logger = winston.createLogger({
  level: level(),
  levels,
  format,
  transports,
  // Handle uncaught exceptions
  exceptionHandlers: [
    new winston.transports.File({
      filename: path.join('logs', 'exceptions.log'),
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      ),
    }),
  ],
  // Handle unhandled promise rejections
  rejectionHandlers: [
    new winston.transports.File({
      filename: path.join('logs', 'rejections.log'),
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      ),
    }),
  ],
});

// Create logs directory if it doesn't exist
import fs from 'fs';
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// Create Morgan stream for HTTP request logging
const morganStream = {
  write: (message: string) => {
    logger.info(message.trim());
  }
};

// Add stream for Morgan HTTP logging
logger.stream = {
  write: (message: string) => {
    logger.http(message.trim());
  },
} as any;

// Export the logger instance
export { logger };

// Export individual log methods for convenience
export const logError = (message: string, meta?: any) => {
  logger.error(message, meta);
};

export const logWarn = (message: string, meta?: any) => {
  logger.warn(message, meta);
};

export const logInfo = (message: string, meta?: any) => {
  logger.info(message, meta);
};

export const logHttp = (message: string, meta?: any) => {
  logger.http(message, meta);
};

export const logDebug = (message: string, meta?: any) => {
  logger.debug(message, meta);
};

// Export a function to create child loggers
export const createChildLogger = (context: string) => {
  return logger.child({ context });
};

// Export a function to set log level dynamically
export const setLogLevel = (level: string) => {
  logger.level = level;
};

// Export a function to add custom transports
export const addTransport = (transport: winston.transport) => {
  logger.add(transport);
};

// Export a function to remove transports
export const removeTransport = (transport: winston.transport) => {
  logger.remove(transport);
};

// Export a function to clear all transports
export const clearTransports = () => {
  logger.clear();
};

// Export a function to get current log level
export const getLogLevel = () => {
  return logger.level;
};

// Export a function to check if a level is enabled
export const isLevelEnabled = (level: string) => {
  return logger.isLevelEnabled(level);
};

// Export a function to profile operations
export const startTimer = (label: string) => {
  return logger.startTimer();
};

// Export a function to log performance metrics
export const logPerformance = (operation: string, duration: number, meta?: any) => {
  logger.info(`Performance: ${operation} took ${duration}ms`, meta);
};

// Export a function to log API requests
export const logApiRequest = (method: string, url: string, duration: number, statusCode: number, meta?: any) => {
  logger.http(`API ${method} ${url} - ${statusCode} (${duration}ms)`, meta);
};

// Export a function to log database operations
export const logDatabaseOperation = (operation: string, table: string, duration: number, meta?: any) => {
  logger.debug(`Database ${operation} on ${table} took ${duration}ms`, meta);
};

// Export a function to log authentication events
export const logAuthEvent = (event: string, userId: string, success: boolean, meta?: any) => {
  const level = success ? 'info' : 'warn';
  logger[level](`Auth ${event} for user ${userId} - ${success ? 'SUCCESS' : 'FAILED'}`, meta);
};

// Export a function to log business events
export const logBusinessEvent = (event: string, entityType: string, entityId: string, meta?: any) => {
  logger.info(`Business Event: ${event} on ${entityType} ${entityId}`, meta);
};

// Export a function to log security events
export const logSecurityEvent = (event: string, severity: 'low' | 'medium' | 'high' | 'critical', meta?: any) => {
  const level = severity === 'critical' ? 'error' : severity === 'high' ? 'warn' : 'info';
  logger[level](`Security Event: ${event} (${severity.toUpperCase()})`, meta);
};

// Export a function to log system events
export const logSystemEvent = (event: string, meta?: any) => {
  logger.info(`System Event: ${event}`, meta);
};

// Export a function to log user actions
export const logUserAction = (action: string, userId: string, resource: string, meta?: any) => {
  logger.info(`User Action: ${action} by user ${userId} on ${resource}`, meta);
};

// Export a function to log errors with stack traces
export const logErrorWithStack = (error: Error, context?: string) => {
  const message = context ? `${context}: ${error.message}` : error.message;
  logger.error(message, {
    stack: error.stack,
    name: error.name,
    context,
  });
};

// Export a function to log warnings with context
export const logWarningWithContext = (message: string, context: any) => {
  logger.warn(message, { context });
};

// Export a function to log info with structured data
export const logInfoWithData = (message: string, data: any) => {
  logger.info(message, { data });
};

// Export a function to log debug with detailed information
export const logDebugWithDetails = (message: string, details: any) => {
  logger.debug(message, { details });
};

// Export a function to create a request logger middleware
export const createRequestLogger = () => {
  return (req: any, res: any, next: any) => {
    const start = Date.now();
    
    res.on('finish', () => {
      const duration = Date.now() - start;
      logApiRequest(req.method, req.url, duration, res.statusCode, {
        userAgent: req.get('User-Agent'),
        ip: req.ip,
        userId: req.user?.id,
      });
    });
    
    next();
  };
};

// Export a function to create an error logger middleware
export const createErrorLogger = () => {
  return (error: any, req: any, res: any, next: any) => {
    logErrorWithStack(error, `Request Error: ${req.method} ${req.url}`);
    next(error);
  };
};

// Export default logger instance
export default logger;
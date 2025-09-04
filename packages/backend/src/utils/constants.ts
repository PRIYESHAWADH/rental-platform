/**
 * Application Constants
 * 
 * This file contains all application-wide constants including:
 * - HTTP status codes
 * - User roles and permissions
 * - Property types and statuses
 * - Booking statuses
 * - Payment statuses
 * - File upload limits
 * - API endpoints
 * - Environment variables
 */

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

// User Roles
export const USER_ROLES = {
  ADMIN: 'admin',
  LANDLORD: 'landlord',
  TENANT: 'tenant',
  GUEST: 'guest',
} as const;

export type UserRole = typeof USER_ROLES[keyof typeof USER_ROLES];

// User Status
export const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
  PENDING: 'pending',
  VERIFIED: 'verified',
  UNVERIFIED: 'unverified',
} as const;

export type UserStatus = typeof USER_STATUS[keyof typeof USER_STATUS];

// Property Types
export const PROPERTY_TYPES = {
  APARTMENT: 'apartment',
  HOUSE: 'house',
  CONDO: 'condo',
  TOWNHOUSE: 'townhouse',
  STUDIO: 'studio',
  LOFT: 'loft',
  PENTHOUSE: 'penthouse',
  VILLA: 'villa',
  COTTAGE: 'cottage',
  OTHER: 'other',
} as const;

export type PropertyType = typeof PROPERTY_TYPES[keyof typeof PROPERTY_TYPES];

// Property Status
export const PROPERTY_STATUS = {
  AVAILABLE: 'available',
  RENTED: 'rented',
  MAINTENANCE: 'maintenance',
  UNAVAILABLE: 'unavailable',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
} as const;

export type PropertyStatus = typeof PROPERTY_STATUS[keyof typeof PROPERTY_STATUS];

// Property Amenities
export const PROPERTY_AMENITIES = {
  // Basic amenities
  WIFI: 'wifi',
  AIR_CONDITIONING: 'air_conditioning',
  HEATING: 'heating',
  PARKING: 'parking',
  BALCONY: 'balcony',
  GARDEN: 'garden',
  POOL: 'pool',
  GYM: 'gym',
  
  // Kitchen amenities
  DISHWASHER: 'dishwasher',
  MICROWAVE: 'microwave',
  OVEN: 'oven',
  REFRIGERATOR: 'refrigerator',
  
  // Laundry amenities
  WASHING_MACHINE: 'washing_machine',
  DRYER: 'dryer',
  
  // Security amenities
  SECURITY_SYSTEM: 'security_system',
  DOORMAN: 'doorman',
  CCTV: 'cctv',
  
  // Pet amenities
  PET_FRIENDLY: 'pet_friendly',
  
  // Accessibility
  WHEELCHAIR_ACCESSIBLE: 'wheelchair_accessible',
  ELEVATOR: 'elevator',
} as const;

export type PropertyAmenity = typeof PROPERTY_AMENITIES[keyof typeof PROPERTY_AMENITIES];

// Booking Status
export const BOOKING_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
  EXPIRED: 'expired',
  REJECTED: 'rejected',
} as const;

export type BookingStatus = typeof BOOKING_STATUS[keyof typeof BOOKING_STATUS];

// Payment Status
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
  REFUNDED: 'refunded',
  PARTIALLY_REFUNDED: 'partially_refunded',
} as const;

export type PaymentStatus = typeof PAYMENT_STATUS[keyof typeof PAYMENT_STATUS];

// Payment Types
export const PAYMENT_TYPES = {
  RENT: 'rent',
  DEPOSIT: 'deposit',
  MAINTENANCE: 'maintenance',
  LATE_FEE: 'late_fee',
  UTILITY: 'utility',
  OTHER: 'other',
} as const;

export type PaymentType = typeof PAYMENT_TYPES[keyof typeof PAYMENT_TYPES];

// Payment Methods
export const PAYMENT_METHODS = {
  CREDIT_CARD: 'credit_card',
  DEBIT_CARD: 'debit_card',
  BANK_TRANSFER: 'bank_transfer',
  CASH: 'cash',
  DIGITAL_WALLET: 'digital_wallet',
  CHECK: 'check',
} as const;

export type PaymentMethod = typeof PAYMENT_METHODS[keyof typeof PAYMENT_METHODS];

// Payment Gateways
export const PAYMENT_GATEWAYS = {
  STRIPE: 'stripe',
  PAYPAL: 'paypal',
  RAZORPAY: 'razorpay',
  SQUARE: 'square',
  LOCAL: 'local',
} as const;

export type PaymentGateway = typeof PAYMENT_GATEWAYS[keyof typeof PAYMENT_GATEWAYS];

// Maintenance Status
export const MAINTENANCE_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  SCHEDULED: 'scheduled',
} as const;

export type MaintenanceStatus = typeof MAINTENANCE_STATUS[keyof typeof MAINTENANCE_STATUS];

// Maintenance Priority
export const MAINTENANCE_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
} as const;

export type MaintenancePriority = typeof MAINTENANCE_PRIORITY[keyof typeof MAINTENANCE_PRIORITY];

// Maintenance Categories
export const MAINTENANCE_CATEGORIES = {
  PLUMBING: 'plumbing',
  ELECTRICAL: 'electrical',
  HVAC: 'hvac',
  APPLIANCE: 'appliance',
  STRUCTURAL: 'structural',
  LANDSCAPING: 'landscaping',
  CLEANING: 'cleaning',
  OTHER: 'other',
} as const;

export type MaintenanceCategory = typeof MAINTENANCE_CATEGORIES[keyof typeof MAINTENANCE_CATEGORIES];

// Notification Types
export const NOTIFICATION_TYPES = {
  // User notifications
  WELCOME: 'welcome',
  EMAIL_VERIFICATION: 'email_verification',
  PASSWORD_RESET: 'password_reset',
  PROFILE_UPDATE: 'profile_update',
  
  // Property notifications
  PROPERTY_CREATED: 'property_created',
  PROPERTY_UPDATED: 'property_updated',
  PROPERTY_APPROVED: 'property_approved',
  PROPERTY_REJECTED: 'property_rejected',
  
  // Booking notifications
  BOOKING_REQUEST: 'booking_request',
  BOOKING_CONFIRMED: 'booking_confirmed',
  BOOKING_CANCELLED: 'booking_cancelled',
  BOOKING_REMINDER: 'booking_reminder',
  
  // Payment notifications
  PAYMENT_RECEIVED: 'payment_received',
  PAYMENT_FAILED: 'payment_failed',
  PAYMENT_REMINDER: 'payment_reminder',
  REFUND_PROCESSED: 'refund_processed',
  
  // Maintenance notifications
  MAINTENANCE_REQUEST: 'maintenance_request',
  MAINTENANCE_UPDATE: 'maintenance_update',
  MAINTENANCE_COMPLETED: 'maintenance_completed',
  
  // Review notifications
  REVIEW_RECEIVED: 'review_received',
  REVIEW_RESPONSE: 'review_response',
  
  // System notifications
  SYSTEM_MAINTENANCE: 'system_maintenance',
  SECURITY_ALERT: 'security_alert',
} as const;

export type NotificationType = typeof NOTIFICATION_TYPES[keyof typeof NOTIFICATION_TYPES];

// Notification Channels
export const NOTIFICATION_CHANNELS = {
  EMAIL: 'email',
  SMS: 'sms',
  PUSH: 'push',
  IN_APP: 'in_app',
} as const;

export type NotificationChannel = typeof NOTIFICATION_CHANNELS[keyof typeof NOTIFICATION_CHANNELS];

// Review Status
export const REVIEW_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  HIDDEN: 'hidden',
} as const;

export type ReviewStatus = typeof REVIEW_STATUS[keyof typeof REVIEW_STATUS];

// File Upload Limits
export const FILE_UPLOADS = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_FILES: 10,
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
  ALLOWED_DOCUMENT_TYPES: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
  ],
  UPLOAD_PATHS: {
    PROFILES: 'uploads/profiles',
    PROPERTIES: 'uploads/properties',
    DOCUMENTS: 'uploads/documents',
    MAINTENANCE: 'uploads/maintenance',
    GENERAL: 'uploads/general',
  },
} as const;

// API Endpoints
export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    VERIFY_EMAIL: '/auth/verify-email',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
  },
  
  // User endpoints
  USERS: {
    BASE: '/users',
    PROFILE: '/users/profile',
    SETTINGS: '/users/settings',
    UPLOAD_AVATAR: '/users/upload-avatar',
  },
  
  // Property endpoints
  PROPERTIES: {
    BASE: '/properties',
    SEARCH: '/properties/search',
    FEATURED: '/properties/featured',
    NEARBY: '/properties/nearby',
    UPLOAD_IMAGES: '/properties/:id/upload-images',
  },
  
  // Booking endpoints
  BOOKINGS: {
    BASE: '/bookings',
    MY_BOOKINGS: '/bookings/my-bookings',
    PROPERTY_BOOKINGS: '/properties/:id/bookings',
  },
  
  // Payment endpoints
  PAYMENTS: {
    BASE: '/payments',
    CREATE_INTENT: '/payments/create-intent',
    CONFIRM: '/payments/confirm',
    REFUND: '/payments/:id/refund',
  },
  
  // Maintenance endpoints
  MAINTENANCE: {
    BASE: '/maintenance',
    MY_REQUESTS: '/maintenance/my-requests',
    PROPERTY_REQUESTS: '/properties/:id/maintenance',
  },
  
  // Review endpoints
  REVIEWS: {
    BASE: '/reviews',
    PROPERTY_REVIEWS: '/properties/:id/reviews',
    MY_REVIEWS: '/reviews/my-reviews',
  },
  
  // Notification endpoints
  NOTIFICATIONS: {
    BASE: '/notifications',
    MARK_READ: '/notifications/:id/mark-read',
    MARK_ALL_READ: '/notifications/mark-all-read',
  },
} as const;

// Environment Variables
export const ENV_VARS = {
  // Server
  NODE_ENV: 'NODE_ENV',
  PORT: 'PORT',
  HOST: 'HOST',
  
  // Database
  DATABASE_URL: 'DATABASE_URL',
  DATABASE_HOST: 'DATABASE_HOST',
  DATABASE_PORT: 'DATABASE_PORT',
  DATABASE_NAME: 'DATABASE_NAME',
  DATABASE_USER: 'DATABASE_USER',
  DATABASE_PASSWORD: 'DATABASE_PASSWORD',
  
  // JWT
  JWT_SECRET: 'JWT_SECRET',
  JWT_EXPIRES_IN: 'JWT_EXPIRES_IN',
  JWT_REFRESH_SECRET: 'JWT_REFRESH_SECRET',
  JWT_REFRESH_EXPIRES_IN: 'JWT_REFRESH_EXPIRES_IN',
  
  // Email
  EMAIL_HOST: 'EMAIL_HOST',
  EMAIL_PORT: 'EMAIL_PORT',
  EMAIL_USER: 'EMAIL_USER',
  EMAIL_PASS: 'EMAIL_PASS',
  EMAIL_FROM: 'EMAIL_FROM',
  
  // AWS S3
  AWS_ACCESS_KEY_ID: 'AWS_ACCESS_KEY_ID',
  AWS_SECRET_ACCESS_KEY: 'AWS_SECRET_ACCESS_KEY',
  AWS_REGION: 'AWS_REGION',
  AWS_S3_BUCKET: 'AWS_S3_BUCKET',
  
  // Redis
  REDIS_URL: 'REDIS_URL',
  REDIS_HOST: 'REDIS_HOST',
  REDIS_PORT: 'REDIS_PORT',
  REDIS_PASSWORD: 'REDIS_PASSWORD',
  
  // Payment Gateways
  STRIPE_SECRET_KEY: 'STRIPE_SECRET_KEY',
  STRIPE_PUBLISHABLE_KEY: 'STRIPE_PUBLISHABLE_KEY',
  STRIPE_WEBHOOK_SECRET: 'STRIPE_WEBHOOK_SECRET',
  
  PAYPAL_CLIENT_ID: 'PAYPAL_CLIENT_ID',
  PAYPAL_CLIENT_SECRET: 'PAYPAL_CLIENT_SECRET',
  
  RAZORPAY_KEY_ID: 'RAZORPAY_KEY_ID',
  RAZORPAY_KEY_SECRET: 'RAZORPAY_KEY_SECRET',
  
  // Security
  CORS_ORIGIN: 'CORS_ORIGIN',
  RATE_LIMIT_WINDOW: 'RATE_LIMIT_WINDOW',
  RATE_LIMIT_MAX: 'RATE_LIMIT_MAX',
  
  // Logging
  LOG_LEVEL: 'LOG_LEVEL',
  LOG_FILE: 'LOG_FILE',
  
  // File Upload
  STORAGE_TYPE: 'STORAGE_TYPE',
  STORAGE_PATH: 'STORAGE_PATH',
  MAX_FILE_SIZE: 'MAX_FILE_SIZE',
} as const;

// Default Values
export const DEFAULTS = {
  PORT: 3001,
  HOST: 'localhost',
  NODE_ENV: 'development',
  JWT_EXPIRES_IN: '24h',
  JWT_REFRESH_EXPIRES_IN: '7d',
  LOG_LEVEL: 'info',
  RATE_LIMIT_WINDOW: 15 * 60 * 1000, // 15 minutes
  RATE_LIMIT_MAX: 100, // 100 requests per window
  CORS_ORIGIN: ['http://localhost:3000', 'http://localhost:3001'],
  STORAGE_TYPE: 'local',
  STORAGE_PATH: 'uploads',
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
} as const;

// Validation Rules
export const VALIDATION_RULES = {
  USER: {
    MIN_NAME_LENGTH: 2,
    MAX_NAME_LENGTH: 50,
    MIN_PASSWORD_LENGTH: 8,
    MAX_PASSWORD_LENGTH: 128,
    PHONE_REGEX: /^(\+91|0)?[789]\d{9}$/,
    MIN_BIO_LENGTH: 10,
    MAX_BIO_LENGTH: 500,
  },
  PROPERTY: {
    MIN_TITLE_LENGTH: 10,
    MAX_TITLE_LENGTH: 100,
    MIN_DESCRIPTION_LENGTH: 50,
    MAX_DESCRIPTION_LENGTH: 2000,
    MIN_PRICE: 1000,
    MAX_PRICE: 1000000,
    MIN_BEDROOMS: 0,
    MAX_BEDROOMS: 10,
    MIN_BATHROOMS: 0,
    MAX_BATHROOMS: 10,
    MIN_AREA: 100,
    MAX_AREA: 10000,
  },
  REVIEW: {
    MIN_RATING: 1,
    MAX_RATING: 5,
    MIN_COMMENT_LENGTH: 10,
    MAX_COMMENT_LENGTH: 1000,
  },
  SEARCH: {
    MIN_QUERY_LENGTH: 2,
    MAX_QUERY_LENGTH: 100,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
    DEFAULT_RADIUS: 10,
    MAX_RADIUS: 50,
  },
} as const;

// Cache Keys
export const CACHE_KEYS = {
  USER_PROFILE: (userId: string) => `user:profile:${userId}`,
  PROPERTY_DETAILS: (propertyId: string) => `property:details:${propertyId}`,
  PROPERTY_SEARCH: (query: string) => `property:search:${query}`,
  USER_BOOKINGS: (userId: string) => `user:bookings:${userId}`,
  USER_PAYMENTS: (userId: string) => `user:payments:${userId}`,
  USER_NOTIFICATIONS: (userId: string) => `user:notifications:${userId}`,
  SYSTEM_STATS: 'system:stats',
  FEATURED_PROPERTIES: 'featured:properties',
  POPULAR_LOCATIONS: 'popular:locations',
} as const;

// Cache TTL (Time To Live) in seconds
export const CACHE_TTL = {
  USER_PROFILE: 300, // 5 minutes
  PROPERTY_DETAILS: 600, // 10 minutes
  PROPERTY_SEARCH: 300, // 5 minutes
  USER_BOOKINGS: 180, // 3 minutes
  USER_PAYMENTS: 180, // 3 minutes
  USER_NOTIFICATIONS: 60, // 1 minute
  SYSTEM_STATS: 3600, // 1 hour
  FEATURED_PROPERTIES: 1800, // 30 minutes
  POPULAR_LOCATIONS: 7200, // 2 hours
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  // General errors
  INTERNAL_SERVER_ERROR: 'Internal server error',
  NOT_FOUND: 'Resource not found',
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Access forbidden',
  VALIDATION_ERROR: 'Validation error',
  RATE_LIMIT_EXCEEDED: 'Rate limit exceeded',
  
  // Auth errors
  INVALID_CREDENTIALS: 'Invalid email or password',
  USER_NOT_FOUND: 'User not found',
  EMAIL_ALREADY_EXISTS: 'Email already exists',
  INVALID_TOKEN: 'Invalid or expired token',
  PASSWORD_MISMATCH: 'Passwords do not match',
  
  // Property errors
  PROPERTY_NOT_FOUND: 'Property not found',
  PROPERTY_NOT_AVAILABLE: 'Property is not available',
  INSUFFICIENT_PERMISSIONS: 'Insufficient permissions',
  
  // Booking errors
  BOOKING_NOT_FOUND: 'Booking not found',
  DATES_NOT_AVAILABLE: 'Selected dates are not available',
  BOOKING_EXPIRED: 'Booking has expired',
  
  // Payment errors
  PAYMENT_FAILED: 'Payment failed',
  INSUFFICIENT_FUNDS: 'Insufficient funds',
  PAYMENT_NOT_FOUND: 'Payment not found',
  
  // File upload errors
  FILE_TOO_LARGE: 'File size exceeds limit',
  INVALID_FILE_TYPE: 'Invalid file type',
  UPLOAD_FAILED: 'File upload failed',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  // General success
  CREATED: 'Resource created successfully',
  UPDATED: 'Resource updated successfully',
  DELETED: 'Resource deleted successfully',
  
  // Auth success
  LOGIN_SUCCESS: 'Login successful',
  REGISTRATION_SUCCESS: 'Registration successful',
  LOGOUT_SUCCESS: 'Logout successful',
  PASSWORD_CHANGED: 'Password changed successfully',
  
  // Property success
  PROPERTY_CREATED: 'Property created successfully',
  PROPERTY_UPDATED: 'Property updated successfully',
  PROPERTY_DELETED: 'Property deleted successfully',
  
  // Booking success
  BOOKING_CREATED: 'Booking created successfully',
  BOOKING_CONFIRMED: 'Booking confirmed successfully',
  BOOKING_CANCELLED: 'Booking cancelled successfully',
  
  // Payment success
  PAYMENT_SUCCESS: 'Payment processed successfully',
  REFUND_SUCCESS: 'Refund processed successfully',
  
  // File upload success
  FILE_UPLOADED: 'File uploaded successfully',
} as const;

// Export all constants
export default {
  HTTP_STATUS,
  USER_ROLES,
  USER_STATUS,
  PROPERTY_TYPES,
  PROPERTY_STATUS,
  PROPERTY_AMENITIES,
  BOOKING_STATUS,
  PAYMENT_STATUS,
  PAYMENT_TYPES,
  PAYMENT_METHODS,
  PAYMENT_GATEWAYS,
  MAINTENANCE_STATUS,
  MAINTENANCE_PRIORITY,
  MAINTENANCE_CATEGORIES,
  NOTIFICATION_TYPES,
  NOTIFICATION_CHANNELS,
  REVIEW_STATUS,
  FILE_UPLOADS,
  API_ENDPOINTS,
  ENV_VARS,
  DEFAULTS,
  VALIDATION_RULES,
  CACHE_KEYS,
  CACHE_TTL,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
};

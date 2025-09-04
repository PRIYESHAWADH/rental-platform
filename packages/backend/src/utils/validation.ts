import { z } from 'zod';
import { VALIDATION_RULES } from './constants';

/**
 * Validation Utilities
 * 
 * This file provides comprehensive validation functions using Zod schemas
 * for all application data validation needs.
 */

// Base validation schemas
export const baseSchemas = {
  id: z.string().uuid('Invalid ID format'),
  email: z.string().email('Invalid email format').min(5).max(254),
  password: z.string()
    .min(VALIDATION_RULES.USER.MIN_PASSWORD_LENGTH, `Password must be at least ${VALIDATION_RULES.USER.MIN_PASSWORD_LENGTH} characters`)
    .max(VALIDATION_RULES.USER.MAX_PASSWORD_LENGTH, `Password must be at most ${VALIDATION_RULES.USER.MAX_PASSWORD_LENGTH} characters`)
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  phone: z.string().regex(VALIDATION_RULES.USER.PHONE_REGEX, 'Invalid phone number format'),
  name: z.string()
    .min(VALIDATION_RULES.USER.MIN_NAME_LENGTH, `Name must be at least ${VALIDATION_RULES.USER.MIN_NAME_LENGTH} characters`)
    .max(VALIDATION_RULES.USER.MAX_NAME_LENGTH, `Name must be at most ${VALIDATION_RULES.USER.MAX_NAME_LENGTH} characters`),
  description: z.string()
    .min(VALIDATION_RULES.PROPERTY.MIN_DESCRIPTION_LENGTH, `Description must be at least ${VALIDATION_RULES.PROPERTY.MIN_DESCRIPTION_LENGTH} characters`)
    .max(VALIDATION_RULES.PROPERTY.MAX_DESCRIPTION_LENGTH, `Description must be at most ${VALIDATION_RULES.PROPERTY.MAX_DESCRIPTION_LENGTH} characters`),
  price: z.number()
    .min(VALIDATION_RULES.PROPERTY.MIN_PRICE, `Price must be at least ${VALIDATION_RULES.PROPERTY.MIN_PRICE}`)
    .max(VALIDATION_RULES.PROPERTY.MAX_PRICE, `Price must be at most ${VALIDATION_RULES.PROPERTY.MAX_PRICE}`),
  rating: z.number()
    .min(VALIDATION_RULES.REVIEW.MIN_RATING, `Rating must be at least ${VALIDATION_RULES.REVIEW.MIN_RATING}`)
    .max(VALIDATION_RULES.REVIEW.MAX_RATING, `Rating must be at most ${VALIDATION_RULES.REVIEW.MAX_RATING}`),
  comment: z.string()
    .min(VALIDATION_RULES.REVIEW.MIN_COMMENT_LENGTH, `Comment must be at least ${VALIDATION_RULES.REVIEW.MIN_COMMENT_LENGTH} characters`)
    .max(VALIDATION_RULES.REVIEW.MAX_COMMENT_LENGTH, `Comment must be at most ${VALIDATION_RULES.REVIEW.MAX_COMMENT_LENGTH} characters`),
  date: z.string().datetime('Invalid date format'),
  coordinates: z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
  }),
  pagination: z.object({
    page: z.number().int().min(1).default(1),
    limit: z.number().int().min(1).max(VALIDATION_RULES.SEARCH.MAX_LIMIT).default(VALIDATION_RULES.SEARCH.DEFAULT_LIMIT),
  }),
} as const;

// User validation schemas
export const userSchemas = {
  // Registration
  register: z.object({
    email: baseSchemas.email,
    password: baseSchemas.password,
    confirmPassword: baseSchemas.password,
    firstName: baseSchemas.name,
    lastName: baseSchemas.name,
    phone: baseSchemas.phone.optional(),
    role: z.enum(['TENANT', 'LANDLORD']).default('TENANT'),
    acceptTerms: z.boolean().refine(val => val === true, 'You must accept the terms and conditions'),
  }).refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  }),

  // Login
  login: z.object({
    email: baseSchemas.email,
    password: z.string().min(1, 'Password is required'),
  }),

  // Password reset request
  forgotPassword: z.object({
    email: baseSchemas.email,
  }),

  // Password reset
  resetPassword: z.object({
    token: z.string().min(1, 'Reset token is required'),
    password: baseSchemas.password,
    confirmPassword: baseSchemas.password,
  }).refine(data => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  }),

  // Profile update
  updateProfile: z.object({
    firstName: baseSchemas.name.optional(),
    lastName: baseSchemas.name.optional(),
    phone: baseSchemas.phone.optional(),
    bio: z.string().max(500, 'Bio must be at most 500 characters').optional(),
    address: z.object({
      street: z.string().max(100).optional(),
      city: z.string().max(50).optional(),
      state: z.string().max(50).optional(),
      zipCode: z.string().max(20).optional(),
      country: z.string().max(50).optional(),
    }).optional(),
  }),

  // Change password
  changePassword: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: baseSchemas.password,
    confirmPassword: baseSchemas.password,
  }).refine(data => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  }),

  // Email verification
  verifyEmail: z.object({
    token: z.string().min(1, 'Verification token is required'),
  }),

  // Phone verification
  verifyPhone: z.object({
    phone: baseSchemas.phone,
    code: z.string().length(6, 'Verification code must be 6 digits'),
  }),

  // Tenant profile update
  updateTenantProfile: z.object({
    employmentStatus: z.string().optional(),
    employerName: z.string().optional(),
    monthlyIncome: z.number().positive().optional(),
    preferredLocations: z.array(z.string()).optional(),
    preferredPropertyTypes: z.array(z.string()).optional(),
    budgetMin: z.number().positive().optional(),
    budgetMax: z.number().positive().optional(),
    moveInDate: baseSchemas.date.optional(),
    leaseTermPreference: z.string().optional(),
    creditScore: z.number().int().min(300).max(850).optional(),
    emergencyContactName: z.string().optional(),
    emergencyContactPhone: baseSchemas.phone.optional(),
  }),

  // Landlord profile update
  updateLandlordProfile: z.object({
    companyName: z.string().optional(),
    gstNumber: z.string().optional(),
    panNumber: z.string().optional(),
    bankName: z.string().optional(),
    accountNumber: z.string().optional(),
    ifscCode: z.string().optional(),
    accountHolderName: z.string().optional(),
    businessAddress: z.string().optional(),
  }),
} as const;

// Property validation schemas
export const propertySchemas = {
  // Create property
  create: z.object({
    title: z.string()
      .min(VALIDATION_RULES.PROPERTY.MIN_TITLE_LENGTH, `Title must be at least ${VALIDATION_RULES.PROPERTY.MIN_TITLE_LENGTH} characters`)
      .max(VALIDATION_RULES.PROPERTY.MAX_TITLE_LENGTH, `Title must be at most ${VALIDATION_RULES.PROPERTY.MAX_TITLE_LENGTH} characters`),
    description: baseSchemas.description,
    propertyType: z.enum(['APARTMENT', 'HOUSE', 'VILLA', 'STUDIO', 'PG', 'HOSTEL', 'OFFICE', 'SHOP', 'WAREHOUSE', 'LAND']),
    listingType: z.enum(['RENT', 'LEASE', 'PG', 'COLIVING']),
    price: baseSchemas.price,
    securityDeposit: baseSchemas.price,
    maintenanceFee: z.number().positive().optional(),
    availableFrom: baseSchemas.date,
    minLeaseDuration: z.number().int().min(1),
    maxLeaseDuration: z.number().int().min(1).optional(),
    furnished: z.boolean().default(false),
    furnishingDetails: z.string().optional(),
    builtUpArea: z.number().positive(),
    carpetArea: z.number().positive().optional(),
    bedrooms: z.number().int().min(0).optional(),
    bathrooms: z.number().int().min(0).optional(),
    balconies: z.number().int().min(0).optional(),
    floors: z.number().int().min(1).optional(),
    floorNumber: z.number().int().min(0).optional(),
    carParking: z.number().int().min(0).default(0),
    twoWheelerParking: z.number().int().min(0).default(0),
    petFriendly: z.boolean().default(false),
    nonVegAllowed: z.boolean().default(true),
    bachelorsAllowed: z.boolean().default(true),
    familiesAllowed: z.boolean().default(true),
    preferredTenants: z.string().optional(),
    amenities: z.array(z.string()).optional(),
    rules: z.array(z.string()).optional(),
    nearbyPlaces: z.array(z.string()).optional(),
    location: z.object({
      address: z.string().max(100),
      locality: z.string().max(50),
      city: z.string().max(50),
      state: z.string().max(50),
      country: z.string().max(50),
      postalCode: z.string().max(20),
      latitude: z.number().min(-90).max(90).optional(),
      longitude: z.number().min(-180).max(180).optional(),
      landmark: z.string().optional(),
    }),
  }),

  // Update property
  update: z.object({
    title: z.string()
      .min(VALIDATION_RULES.PROPERTY.MIN_TITLE_LENGTH, `Title must be at least ${VALIDATION_RULES.PROPERTY.MIN_TITLE_LENGTH} characters`)
      .max(VALIDATION_RULES.PROPERTY.MAX_TITLE_LENGTH, `Title must be at most ${VALIDATION_RULES.PROPERTY.MAX_TITLE_LENGTH} characters`)
      .optional(),
    description: baseSchemas.description.optional(),
    propertyType: z.enum(['APARTMENT', 'HOUSE', 'VILLA', 'STUDIO', 'PG', 'HOSTEL', 'OFFICE', 'SHOP', 'WAREHOUSE', 'LAND']).optional(),
    listingType: z.enum(['RENT', 'LEASE', 'PG', 'COLIVING']).optional(),
    price: baseSchemas.price.optional(),
    securityDeposit: baseSchemas.price.optional(),
    maintenanceFee: z.number().positive().optional(),
    availableFrom: baseSchemas.date.optional(),
    minLeaseDuration: z.number().int().min(1).optional(),
    maxLeaseDuration: z.number().int().min(1).optional(),
    furnished: z.boolean().optional(),
    furnishingDetails: z.string().optional(),
    builtUpArea: z.number().positive().optional(),
    carpetArea: z.number().positive().optional(),
    bedrooms: z.number().int().min(0).optional(),
    bathrooms: z.number().int().min(0).optional(),
    balconies: z.number().int().min(0).optional(),
    floors: z.number().int().min(1).optional(),
    floorNumber: z.number().int().min(0).optional(),
    carParking: z.number().int().min(0).optional(),
    twoWheelerParking: z.number().int().min(0).optional(),
    petFriendly: z.boolean().optional(),
    nonVegAllowed: z.boolean().optional(),
    bachelorsAllowed: z.boolean().optional(),
    familiesAllowed: z.boolean().optional(),
    preferredTenants: z.string().optional(),
    amenities: z.array(z.string()).optional(),
    rules: z.array(z.string()).optional(),
    nearbyPlaces: z.array(z.string()).optional(),
    location: z.object({
      address: z.string().max(100).optional(),
      locality: z.string().max(50).optional(),
      city: z.string().max(50).optional(),
      state: z.string().max(50).optional(),
      country: z.string().max(50).optional(),
      postalCode: z.string().max(20).optional(),
      latitude: z.number().min(-90).max(90).optional(),
      longitude: z.number().min(-180).max(180).optional(),
      landmark: z.string().optional(),
    }).optional(),
  }),

  // Property search
  search: z.object({
    query: z.string()
      .min(VALIDATION_RULES.SEARCH.MIN_QUERY_LENGTH, `Search query must be at least ${VALIDATION_RULES.SEARCH.MIN_QUERY_LENGTH} characters`)
      .max(VALIDATION_RULES.SEARCH.MAX_QUERY_LENGTH, `Search query must be at most ${VALIDATION_RULES.SEARCH.MAX_QUERY_LENGTH} characters`)
      .optional(),
    propertyType: z.enum(['APARTMENT', 'HOUSE', 'VILLA', 'STUDIO', 'PG', 'HOSTEL', 'OFFICE', 'SHOP', 'WAREHOUSE', 'LAND']).optional(),
    listingType: z.enum(['RENT', 'LEASE', 'PG', 'COLIVING']).optional(),
    minPrice: z.number().min(0).optional(),
    maxPrice: z.number().min(0).optional(),
    minBedrooms: z.number().int().min(0).optional(),
    maxBedrooms: z.number().int().min(0).optional(),
    minBathrooms: z.number().int().min(0).optional(),
    maxBathrooms: z.number().int().min(0).optional(),
    minArea: z.number().min(0).optional(),
    maxArea: z.number().min(0).optional(),
    amenities: z.array(z.string()).optional(),
    petFriendly: z.boolean().optional(),
    furnished: z.boolean().optional(),
    location: baseSchemas.coordinates.optional(),
    radius: z.number()
      .min(0)
      .max(VALIDATION_RULES.SEARCH.MAX_RADIUS, `Radius must be at most ${VALIDATION_RULES.SEARCH.MAX_RADIUS} km`)
      .default(VALIDATION_RULES.SEARCH.DEFAULT_RADIUS),
    availableFrom: baseSchemas.date.optional(),
    page: baseSchemas.pagination.shape.page,
    limit: baseSchemas.pagination.shape.limit,
  }),

  // Property ID
  id: z.object({
    id: baseSchemas.id,
  }),
} as const;

// Booking validation schemas
export const bookingSchemas = {
  // Create booking
  create: z.object({
    propertyId: baseSchemas.id,
    moveInDate: baseSchemas.date,
    moveOutDate: baseSchemas.date.optional(),
    duration: z.number().int().min(1, 'Duration must be at least 1 month'),
    totalAmount: baseSchemas.price,
    securityDeposit: baseSchemas.price,
    notes: z.string().max(500, 'Notes must be at most 500 characters').optional(),
  }).refine(data => {
    if (data.moveOutDate) {
      return new Date(data.moveOutDate) > new Date(data.moveInDate);
    }
    return true;
  }, {
    message: 'Move out date must be after move in date',
    path: ['moveOutDate'],
  }),

  // Update booking
  update: z.object({
    moveInDate: baseSchemas.date.optional(),
    moveOutDate: baseSchemas.date.optional(),
    duration: z.number().int().min(1).optional(),
    totalAmount: baseSchemas.price.optional(),
    securityDeposit: baseSchemas.price.optional(),
    notes: z.string().max(500).optional(),
  }).refine(data => {
    if (data.moveInDate && data.moveOutDate) {
      return new Date(data.moveOutDate) > new Date(data.moveInDate);
    }
    return true;
  }, {
    message: 'Move out date must be after move in date',
    path: ['moveOutDate'],
  }),

  // Update booking status
  updateStatus: z.object({
    status: z.enum(['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'REJECTED']),
    notes: z.string().max(500).optional(),
  }),

  // Extend booking
  extend: z.object({
    additionalDuration: z.number().int().min(1, 'Additional duration must be at least 1 month'),
    notes: z.string().max(500).optional(),
  }),

  // Early checkout
  earlyCheckout: z.object({
    reason: z.string().min(10, 'Reason must be at least 10 characters').max(500, 'Reason must be at most 500 characters'),
    notes: z.string().max(500).optional(),
  }),

  // Booking ID
  id: z.object({
    id: baseSchemas.id,
  }),

  // Property bookings
  propertyBookings: z.object({
    propertyId: baseSchemas.id,
    page: baseSchemas.pagination.shape.page,
    limit: baseSchemas.pagination.shape.limit,
  }),
} as const;

// Payment validation schemas
export const paymentSchemas = {
  // Create payment
  create: z.object({
    bookingId: baseSchemas.id.optional(),
    amount: z.number().positive('Amount must be positive'),
    currency: z.string().default('INR'),
    paymentType: z.enum(['RENT', 'SECURITY_DEPOSIT', 'BOOKING_FEE', 'MAINTENANCE', 'PENALTY', 'REFUND', 'SUBSCRIPTION']),
    paymentMethod: z.enum(['CREDIT_CARD', 'DEBIT_CARD', 'UPI', 'NET_BANKING', 'WALLET', 'CASH', 'BANK_TRANSFER']).optional(),
    paymentGateway: z.enum(['RAZORPAY', 'STRIPE', 'MANUAL']).optional(),
    notes: z.string().max(200, 'Notes must be at most 200 characters').optional(),
    dueDate: baseSchemas.date.optional(),
  }),

  // Process payment
  process: z.object({
    paymentId: baseSchemas.id,
    gatewayResponse: z.record(z.any()),
  }),

  // Refund payment
  refund: z.object({
    paymentId: baseSchemas.id,
    amount: z.number().positive('Refund amount must be positive').optional(),
    reason: z.string().max(200, 'Reason must be at most 200 characters'),
  }),

  // Payment ID
  id: z.object({
    id: baseSchemas.id,
  }),

  // User payments
  userPayments: z.object({
    userId: baseSchemas.id,
    page: baseSchemas.pagination.shape.page,
    limit: baseSchemas.pagination.shape.limit,
  }),
} as const;

// Maintenance validation schemas
export const maintenanceSchemas = {
  // Create maintenance request
  create: z.object({
    propertyId: baseSchemas.id,
    title: z.string().min(10, 'Title must be at least 10 characters').max(100, 'Title must be at most 100 characters'),
    description: z.string().min(20, 'Description must be at least 20 characters').max(1000, 'Description must be at most 1000 characters'),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
    scheduledDate: baseSchemas.date.optional(),
    notes: z.string().max(500, 'Notes must be at most 500 characters').optional(),
    imageUrls: z.array(z.string().url('Invalid image URL')).optional(),
  }),

  // Update maintenance request
  update: z.object({
    title: z.string().min(10).max(100).optional(),
    description: z.string().min(20).max(1000).optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
    scheduledDate: baseSchemas.date.optional(),
    notes: z.string().max(500).optional(),
    imageUrls: z.array(z.string().url()).optional(),
  }),

  // Update maintenance status
  updateStatus: z.object({
    status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
    notes: z.string().max(500, 'Notes must be at most 500 characters').optional(),
    completedDate: baseSchemas.date.optional(),
  }),

  // Schedule maintenance
  schedule: z.object({
    scheduledDate: baseSchemas.date,
    notes: z.string().max(500).optional(),
  }),

  // Complete maintenance
  complete: z.object({
    notes: z.string().max(500).optional(),
    completedDate: baseSchemas.date.optional(),
  }),

  // Add maintenance comment
  comment: z.object({
    comment: z.string().min(10, 'Comment must be at least 10 characters').max(500, 'Comment must be at most 500 characters'),
  }),

  // Maintenance ID
  id: z.object({
    id: baseSchemas.id,
  }),

  // Property maintenance requests
  propertyMaintenance: z.object({
    propertyId: baseSchemas.id,
    page: baseSchemas.pagination.shape.page,
    limit: baseSchemas.pagination.shape.limit,
  }),
} as const;

// Review validation schemas
export const reviewSchemas = {
  // Create review
  create: z.object({
    propertyId: baseSchemas.id,
    rating: baseSchemas.rating,
    comment: baseSchemas.comment.optional(),
    response: z.string().max(1000, 'Response must be at most 1000 characters').optional(),
  }),

  // Update review
  update: z.object({
    rating: baseSchemas.rating.optional(),
    comment: baseSchemas.comment.optional(),
    response: z.string().max(1000).optional(),
  }),

  // Report review
  report: z.object({
    reason: z.string().min(10, 'Reason must be at least 10 characters').max(500, 'Reason must be at most 500 characters'),
    details: z.string().max(1000, 'Details must be at most 1000 characters').optional(),
  }),

  // Review ID
  id: z.object({
    id: baseSchemas.id,
  }),

  // Property reviews
  propertyReviews: z.object({
    propertyId: baseSchemas.id,
    page: baseSchemas.pagination.shape.page,
    limit: baseSchemas.pagination.shape.limit,
  }),
} as const;

// Notification validation schemas
export const notificationSchemas = {
  // Create notification
  create: z.object({
    userId: baseSchemas.id,
    type: z.string().min(1, 'Type is required'),
    title: z.string().min(5, 'Title must be at least 5 characters').max(100, 'Title must be at most 100 characters'),
    message: z.string().min(10, 'Message must be at least 10 characters').max(500, 'Message must be at most 500 characters'),
    actionUrl: z.string().url('Invalid action URL').optional(),
  }),

  // Mark notification as read
  markRead: z.object({
    id: baseSchemas.id,
  }),

  // Notification ID
  id: z.object({
    id: baseSchemas.id,
  }),

  // User notifications
  userNotifications: z.object({
    userId: baseSchemas.id,
    unreadOnly: z.boolean().default(false),
    page: baseSchemas.pagination.shape.page,
    limit: baseSchemas.pagination.shape.limit,
  }),
} as const;

// File upload validation schemas
export const fileUploadSchemas = {
  // Upload file
  upload: z.object({
    file: z.any().refine(file => file && file.size > 0, 'File is required'),
    folder: z.enum(['profiles', 'properties', 'documents', 'maintenance', 'general']).default('general'),
    allowedTypes: z.array(z.string()).optional(),
    maxSize: z.number().positive().optional(),
  }),

  // Delete file
  delete: z.object({
    filePath: z.string().min(1, 'File path is required'),
  }),
} as const;

// Search validation schemas
export const searchSchemas = {
  // General search
  general: z.object({
    query: z.string()
      .min(VALIDATION_RULES.SEARCH.MIN_QUERY_LENGTH, `Search query must be at least ${VALIDATION_RULES.SEARCH.MIN_QUERY_LENGTH} characters`)
      .max(VALIDATION_RULES.SEARCH.MAX_QUERY_LENGTH, `Search query must be at most ${VALIDATION_RULES.SEARCH.MAX_QUERY_LENGTH} characters`),
    type: z.enum(['properties', 'users', 'all']).default('properties'),
    page: baseSchemas.pagination.shape.page,
    limit: baseSchemas.pagination.shape.limit,
  }),

  // Advanced search
  advanced: z.object({
    query: z.string()
      .min(VALIDATION_RULES.SEARCH.MIN_QUERY_LENGTH, `Search query must be at least ${VALIDATION_RULES.SEARCH.MIN_QUERY_LENGTH} characters`)
      .max(VALIDATION_RULES.SEARCH.MAX_QUERY_LENGTH, `Search query must be at least ${VALIDATION_RULES.SEARCH.MAX_QUERY_LENGTH} characters`)
      .optional(),
    filters: z.record(z.any()).optional(),
    sortBy: z.enum(['price', 'date', 'rating', 'distance', 'relevance']).default('relevance'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
    page: baseSchemas.pagination.shape.page,
    limit: baseSchemas.pagination.shape.limit,
  }),
} as const;

// Admin validation schemas
export const adminSchemas = {
  // Update user status
  updateUserStatus: z.object({
    userId: baseSchemas.id,
    status: z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING_VERIFICATION']),
    reason: z.string().max(200, 'Reason must be at most 200 characters').optional(),
  }),

  // Update user KYC status
  updateUserKyc: z.object({
    userId: baseSchemas.id,
    kycStatus: z.enum(['NOT_SUBMITTED', 'PENDING', 'VERIFIED', 'REJECTED']),
    notes: z.string().max(500, 'Notes must be at most 500 characters').optional(),
  }),

  // System statistics
  systemStats: z.object({
    startDate: baseSchemas.date.optional(),
    endDate: baseSchemas.date.optional(),
    groupBy: z.enum(['day', 'week', 'month', 'year']).default('month'),
  }),
} as const;

// Export all validation schemas
export const validationSchemas = {
  base: baseSchemas,
  user: userSchemas,
  property: propertySchemas,
  booking: bookingSchemas,
  payment: paymentSchemas,
  maintenance: maintenanceSchemas,
  review: reviewSchemas,
  notification: notificationSchemas,
  fileUpload: fileUploadSchemas,
  search: searchSchemas,
  admin: adminSchemas,
} as const;

// Validation helper functions
export const validateData = <T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; errors: string[] } => {
  try {
    const validatedData = schema.parse(data);
    return { success: true, data: validatedData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map(err => `${err.path.join('.')}: ${err.message}`);
      return { success: false, errors };
    }
    return { success: false, errors: ['Validation failed'] };
  }
};

export const validatePartial = <T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: Partial<T> } | { success: false; errors: string[] } => {
  try {
    // For now, just return the data as-is since we can't easily make all fields optional
    // This is a simplified approach - in production, you'd want proper partial validation
    return { success: true, data: data as Partial<T> };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map(err => `${err.path.join('.')}: ${err.message}`);
      return { success: false, errors };
    }
    return { success: false, errors: ['Validation failed'] };
  }
};

export const sanitizeData = <T>(schema: z.ZodSchema<T>, data: unknown): Partial<T> => {
  try {
    // For now, just return the data as-is since we can't easily make all fields optional
    // This is a simplified approach - in production, you'd want proper partial validation
    return data as Partial<T>;
  } catch {
    return {};
  }
};

// Export types
export type ValidationSchemas = typeof validationSchemas;
export type BaseSchemas = typeof baseSchemas;
export type UserSchemas = typeof userSchemas;
export type PropertySchemas = typeof propertySchemas;
export type BookingSchemas = typeof bookingSchemas;
export type PaymentSchemas = typeof paymentSchemas;
export type MaintenanceSchemas = typeof maintenanceSchemas;
export type ReviewSchemas = typeof reviewSchemas;
export type NotificationSchemas = typeof notificationSchemas;
export type FileUploadSchemas = typeof fileUploadSchemas;
export type SearchSchemas = typeof searchSchemas;
export type AdminSchemas = typeof adminSchemas;

// Export default
export default validationSchemas;

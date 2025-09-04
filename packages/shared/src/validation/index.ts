import { z } from 'zod';
import {
  UserRole,
  UserStatus,
  KYCStatus,
  PropertyType,
  PropertyStatus,
  BookingStatus,
  RentalApplicationStatus,
  LeaseStatus,
  PaymentStatus,
  PaymentType,
  SubscriptionStatus,
  MaintenanceRequestStatus,
  MaintenanceRequestPriority,
  NotificationType,
} from '../types';

// User validation schemas
export const userRegistrationSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]+$/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    ),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  role: z.nativeEnum(UserRole),
  phoneNumber: z.string().optional(),
});

export const userLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const userUpdateSchema = z.object({
  firstName: z.string().min(1, 'First name is required').optional(),
  lastName: z.string().min(1, 'Last name is required').optional(),
  phoneNumber: z.string().optional(),
});

export const tenantProfileSchema = z.object({
  occupation: z.string().optional(),
  income: z.number().positive('Income must be a positive number').optional(),
  preferredMoveInDate: z.string().optional(),
  preferredLocation: z.string().optional(),
  preferredPropertyType: z.string().optional(),
  preferredBedrooms: z.number().int().positive().optional(),
  preferredBathrooms: z.number().positive().optional(),
  preferredAmenities: z.array(z.string()).optional(),
  preferredRentRange: z
    .object({
      min: z.number().positive(),
      max: z.number().positive(),
    })
    .refine((data) => data.min <= data.max, {
      message: 'Minimum rent must be less than or equal to maximum rent',
      path: ['min'],
    })
    .optional(),
});

export const landlordProfileSchema = z.object({
  companyName: z.string().optional(),
  businessAddress: z.string().optional(),
  taxId: z.string().optional(),
  businessLicenseNumber: z.string().optional(),
  yearsOfExperience: z.number().int().nonnegative().optional(),
});

export const userStatusSchema = z.object({
  status: z.nativeEnum(UserStatus),
});

export const kycStatusSchema = z.object({
  kycStatus: z.nativeEnum(KYCStatus),
  rejectionReason: z.string().optional(),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]+$/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    ),
});

export const passwordResetRequestSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const passwordResetSchema = z.object({
  token: z.string().min(1, 'Token is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]+$/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    ),
});

// Property validation schemas
export const propertyCreateSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  type: z.nativeEnum(PropertyType),
  address: z.object({
    street: z.string().min(1, 'Street is required'),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    zipCode: z.string().min(1, 'Zip code is required'),
    country: z.string().min(1, 'Country is required'),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
  }),
  bedrooms: z.number().int().positive('Bedrooms must be a positive number'),
  bathrooms: z.number().positive('Bathrooms must be a positive number'),
  size: z.number().positive('Size must be a positive number'),
  rent: z.number().positive('Rent must be a positive number'),
  deposit: z.number().nonnegative('Deposit must be a non-negative number'),
  availableFrom: z.string(),
  leaseTerm: z.number().int().positive('Lease term must be a positive number'),
  amenities: z.array(z.string()),
  isPetFriendly: z.boolean(),
  isSmokingAllowed: z.boolean(),
  isFurnished: z.boolean(),
  parkingAvailable: z.boolean(),
  utilities: z.array(z.string()),
  utilitiesIncluded: z.boolean(),
});

export const propertyUpdateSchema = propertyCreateSchema.partial();

export const propertyStatusSchema = z.object({
  status: z.nativeEnum(PropertyStatus),
  rejectionReason: z.string().optional(),
});

// Booking validation schemas
export const bookingCreateSchema = z.object({
  propertyId: z.string().uuid('Invalid property ID'),
  startDate: z.string(),
  endDate: z.string(),
}).refine(
  (data) => new Date(data.startDate) < new Date(data.endDate),
  {
    message: 'End date must be after start date',
    path: ['endDate'],
  }
);

export const bookingStatusSchema = z.object({
  status: z.nativeEnum(BookingStatus),
  rejectionReason: z.string().optional(),
});

// Rental application validation schemas
export const rentalApplicationCreateSchema = z.object({
  employmentInfo: z.object({
    employer: z.string().min(1, 'Employer name is required'),
    position: z.string().min(1, 'Position is required'),
    income: z.number().positive('Income must be a positive number'),
    employmentLength: z.number().int().nonnegative('Employment length must be a non-negative number'),
    contactPerson: z.string().min(1, 'Contact person is required'),
    contactPhone: z.string().min(1, 'Contact phone is required'),
  }),
  rentalHistory: z.object({
    currentAddress: z.string().min(1, 'Current address is required'),
    currentLandlord: z.string().min(1, 'Current landlord is required'),
    currentLandlordPhone: z.string().min(1, 'Current landlord phone is required'),
    lengthOfStay: z.number().int().nonnegative('Length of stay must be a non-negative number'),
    reasonForLeaving: z.string().min(1, 'Reason for leaving is required'),
  }),
  references: z.array(
    z.object({
      name: z.string().min(1, 'Reference name is required'),
      relationship: z.string().min(1, 'Relationship is required'),
      phone: z.string().min(1, 'Phone is required'),
      email: z.string().email('Invalid email address'),
    })
  ).min(1, 'At least one reference is required'),
  creditScore: z.number().int().min(300).max(850).optional(),
  backgroundCheckConsent: z.boolean().refine((val) => val === true, {
    message: 'Background check consent is required',
  }),
  additionalInformation: z.string().optional(),
});

export const rentalApplicationStatusSchema = z.object({
  status: z.nativeEnum(RentalApplicationStatus),
  rejectionReason: z.string().optional(),
});

// Lease validation schemas
export const leaseCreateSchema = z.object({
  startDate: z.string(),
  endDate: z.string(),
  rent: z.number().positive('Rent must be a positive number'),
  deposit: z.number().nonnegative('Deposit must be a non-negative number'),
  terms: z.string().min(1, 'Terms are required'),
}).refine(
  (data) => new Date(data.startDate) < new Date(data.endDate),
  {
    message: 'End date must be after start date',
    path: ['endDate'],
  }
);

export const leaseStatusSchema = z.object({
  status: z.nativeEnum(LeaseStatus),
  terminationReason: z.string().optional(),
});

// Payment validation schemas
export const paymentCreateSchema = z.object({
  amount: z.number().positive('Amount must be a positive number'),
  currency: z.string().min(1, 'Currency is required'),
  type: z.nativeEnum(PaymentType),
  description: z.string().optional(),
  bookingId: z.string().uuid('Invalid booking ID').optional(),
  subscriptionId: z.string().uuid('Invalid subscription ID').optional(),
  metadata: z.record(z.string()).optional(),
});

export const paymentStatusSchema = z.object({
  status: z.nativeEnum(PaymentStatus),
});

export const refundCreateSchema = z.object({
  amount: z.number().positive('Amount must be a positive number'),
  reason: z.string().min(1, 'Reason is required'),
});

// Subscription validation schemas
export const subscriptionCreateSchema = z.object({
  planId: z.string().uuid('Invalid plan ID'),
});

export const subscriptionPlanCreateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().min(1, 'Description is required'),
  price: z.number().positive('Price must be a positive number'),
  currency: z.string().min(1, 'Currency is required'),
  interval: z.enum(['month', 'year']),
  features: z.array(z.string()),
  isActive: z.boolean(),
});

export const subscriptionPlanUpdateSchema = subscriptionPlanCreateSchema.partial();

// Maintenance request validation schemas
export const maintenanceRequestCreateSchema = z.object({
  propertyId: z.string().uuid('Invalid property ID'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  priority: z.nativeEnum(MaintenanceRequestPriority),
  availableDates: z.array(z.string()).optional(),
  preferredTime: z.string().optional(),
  notes: z.string().optional(),
});

export const maintenanceRequestUpdateSchema = z.object({
  title: z.string().min(1, 'Title is required').optional(),
  description: z.string().min(1, 'Description is required').optional(),
  priority: z.nativeEnum(MaintenanceRequestPriority).optional(),
  availableDates: z.array(z.string()).optional(),
  preferredTime: z.string().optional(),
  notes: z.string().optional(),
});

export const maintenanceRequestStatusSchema = z.object({
  status: z.nativeEnum(MaintenanceRequestStatus),
  notes: z.string().optional(),
});

// Notification validation schemas
export const notificationCreateSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  title: z.string().min(1, 'Title is required'),
  message: z.string().min(1, 'Message is required'),
  type: z.nativeEnum(NotificationType),
  data: z.record(z.any()).optional(),
});

export const bulkNotificationCreateSchema = z.object({
  userIds: z.array(z.string().uuid('Invalid user ID')),
  title: z.string().min(1, 'Title is required'),
  message: z.string().min(1, 'Message is required'),
  type: z.nativeEnum(NotificationType),
  data: z.record(z.any()).optional(),
});

// Review validation schemas
export const reviewCreateSchema = z.object({
  propertyId: z.string().uuid('Invalid property ID').optional(),
  landlordId: z.string().uuid('Invalid landlord ID').optional(),
  rating: z.number().int().min(1).max(5, 'Rating must be between 1 and 5'),
  comment: z.string().min(1, 'Comment is required'),
}).refine(
  (data) => data.propertyId !== undefined || data.landlordId !== undefined,
  {
    message: 'Either property ID or landlord ID must be provided',
    path: ['propertyId'],
  }
);

export const reviewUpdateSchema = z.object({
  rating: z.number().int().min(1).max(5, 'Rating must be between 1 and 5').optional(),
  comment: z.string().min(1, 'Comment is required').optional(),
  response: z.string().optional(),
});

// Pagination and filter validation schemas
export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const propertyFilterSchema = paginationSchema.extend({
  type: z.nativeEnum(PropertyType).optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  minBedrooms: z.number().int().positive().optional(),
  maxBedrooms: z.number().int().positive().optional(),
  minBathrooms: z.number().positive().optional(),
  maxBathrooms: z.number().positive().optional(),
  minRent: z.number().positive().optional(),
  maxRent: z.number().positive().optional(),
  availableFrom: z.string().optional(),
  isPetFriendly: z.boolean().optional(),
  isSmokingAllowed: z.boolean().optional(),
  isFurnished: z.boolean().optional(),
  parkingAvailable: z.boolean().optional(),
  utilitiesIncluded: z.boolean().optional(),
  status: z.nativeEnum(PropertyStatus).optional(),
});

export const bookingFilterSchema = paginationSchema.extend({
  status: z.nativeEnum(BookingStatus).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  propertyId: z.string().uuid('Invalid property ID').optional(),
  tenantId: z.string().uuid('Invalid tenant ID').optional(),
});

export const paymentFilterSchema = paginationSchema.extend({
  status: z.nativeEnum(PaymentStatus).optional(),
  type: z.nativeEnum(PaymentType).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  userId: z.string().uuid('Invalid user ID').optional(),
  bookingId: z.string().uuid('Invalid booking ID').optional(),
  propertyId: z.string().uuid('Invalid property ID').optional(),
});

export const maintenanceFilterSchema = paginationSchema.extend({
  status: z.nativeEnum(MaintenanceRequestStatus).optional(),
  priority: z.nativeEnum(MaintenanceRequestPriority).optional(),
  propertyId: z.string().uuid('Invalid property ID').optional(),
  tenantId: z.string().uuid('Invalid tenant ID').optional(),
  landlordId: z.string().uuid('Invalid landlord ID').optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export const notificationFilterSchema = paginationSchema.extend({
  isRead: z.boolean().optional(),
  type: z.nativeEnum(NotificationType).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export const reviewFilterSchema = paginationSchema.extend({
  propertyId: z.string().uuid('Invalid property ID').optional(),
  landlordId: z.string().uuid('Invalid landlord ID').optional(),
  tenantId: z.string().uuid('Invalid tenant ID').optional(),
  minRating: z.number().int().min(1).max(5).optional(),
  maxRating: z.number().int().min(1).max(5).optional(),
});

export const userFilterSchema = paginationSchema.extend({
  role: z.nativeEnum(UserRole).optional(),
  status: z.nativeEnum(UserStatus).optional(),
  kycStatus: z.nativeEnum(KYCStatus).optional(),
  emailVerified: z.boolean().optional(),
  search: z.string().optional(),
});
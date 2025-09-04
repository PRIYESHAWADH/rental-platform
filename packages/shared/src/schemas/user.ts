import { z } from 'zod';
import { UserRole, UserStatus, KYCStatus } from '../types';

// Base user schema
export const userSchema = z.object({
  id: z.string().uuid().optional(),
  email: z.string().email(),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().regex(/^\+?[0-9]{10,15}$/, 'Invalid phone number').optional(),
  profilePicture: z.string().url().optional(),
  role: z.nativeEnum(UserRole),
  status: z.nativeEnum(UserStatus).optional().default(UserStatus.PENDING),
  kycStatus: z.nativeEnum(KYCStatus).optional().default(KYCStatus.NOT_STARTED),
  kycVerificationId: z.string().optional(),
});

// Registration schema
export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  confirmPassword: z.string(),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().regex(/^\+?[0-9]{10,15}$/, 'Invalid phone number').optional(),
  role: z.nativeEnum(UserRole),
  acceptTerms: z.boolean().refine(val => val === true, {
    message: 'You must accept the terms and conditions',
  }),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

// Login schema
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

// Password reset request schema
export const passwordResetRequestSchema = z.object({
  email: z.string().email('Invalid email address'),
});

// Password reset schema
export const passwordResetSchema = z.object({
  token: z.string(),
  password: z.string().min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

// Profile update schema
export const profileUpdateSchema = z.object({
  firstName: z.string().min(1, 'First name is required').optional(),
  lastName: z.string().min(1, 'Last name is required').optional(),
  phone: z.string().regex(/^\+?[0-9]{10,15}$/, 'Invalid phone number').optional(),
  profilePicture: z.string().url().optional().nullable(),
});

// Tenant preferences schema
export const tenantPreferencesSchema = z.object({
  moveInDate: z.date().optional(),
  budget: z.object({
    min: z.number().min(0),
    max: z.number().min(0),
  }).optional(),
  propertyTypes: z.array(z.string()).optional(),
  amenities: z.array(z.string()).optional(),
  locations: z.array(z.string()).optional(),
});

// Tenant employment details schema
export const employmentDetailsSchema = z.object({
  employer: z.string().optional(),
  position: z.string().optional(),
  income: z.number().min(0).optional(),
  employmentProofUrl: z.string().url().optional(),
});

// Landlord bank details schema
export const bankDetailsSchema = z.object({
  accountNumber: z.string().min(1, 'Account number is required'),
  ifscCode: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC code'),
  accountHolderName: z.string().min(1, 'Account holder name is required'),
  bankName: z.string().min(1, 'Bank name is required'),
});

// Landlord verification documents schema
export const verificationDocumentsSchema = z.object({
  idProofUrl: z.string().url().optional(),
  addressProofUrl: z.string().url().optional(),
  businessRegistrationUrl: z.string().url().optional(),
});
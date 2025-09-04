import { z } from 'zod';
import { BookingStatus, LeaseStatus } from '../types';

// Booking schema
export const bookingSchema = z.object({
  id: z.string().uuid().optional(),
  propertyId: z.string().uuid(),
  tenantId: z.string().uuid(),
  landlordId: z.string().uuid(),
  status: z.nativeEnum(BookingStatus).optional().default(BookingStatus.PENDING),
  startDate: z.date(),
  endDate: z.date(),
  monthlyRent: z.number().min(1, 'Monthly rent must be greater than 0'),
  securityDeposit: z.number().min(0, 'Security deposit cannot be negative'),
  maintenanceFee: z.number().min(0, 'Maintenance fee cannot be negative').optional(),
  totalAmount: z.number().min(1, 'Total amount must be greater than 0'),
  paymentStatus: z.enum(['pending', 'partial', 'completed']).optional().default('pending'),
  leaseId: z.string().uuid().optional(),
  cancellationReason: z.string().optional(),
  rejectionReason: z.string().optional(),
}).refine(
  data => data.endDate > data.startDate,
  {
    message: 'End date must be after start date',
    path: ['endDate'],
  }
);

// Lease schema
export const leaseSchema = z.object({
  id: z.string().uuid().optional(),
  bookingId: z.string().uuid(),
  propertyId: z.string().uuid(),
  tenantId: z.string().uuid(),
  landlordId: z.string().uuid(),
  status: z.nativeEnum(LeaseStatus).optional().default(LeaseStatus.DRAFT),
  startDate: z.date(),
  endDate: z.date(),
  monthlyRent: z.number().min(1, 'Monthly rent must be greater than 0'),
  securityDeposit: z.number().min(0, 'Security deposit cannot be negative'),
  maintenanceFee: z.number().min(0, 'Maintenance fee cannot be negative').optional(),
  terms: z.string().min(1, 'Lease terms are required'),
  specialConditions: z.string().optional(),
  documentUrl: z.string().url('Invalid document URL'),
  landlordSignatureUrl: z.string().url('Invalid signature URL').optional(),
  landlordSignedAt: z.date().optional(),
  tenantSignatureUrl: z.string().url('Invalid signature URL').optional(),
  tenantSignedAt: z.date().optional(),
}).refine(
  data => data.endDate > data.startDate,
  {
    message: 'End date must be after start date',
    path: ['endDate'],
  }
);

// Rental application schema
export const rentalApplicationSchema = z.object({
  id: z.string().uuid().optional(),
  propertyId: z.string().uuid(),
  tenantId: z.string().uuid(),
  status: z.enum(['pending', 'approved', 'rejected']).optional().default('pending'),
  moveInDate: z.date(),
  leaseDuration: z.number().int().min(1, 'Lease duration must be at least 1 month'),
  employmentDetails: z.object({
    employer: z.string().min(1, 'Employer name is required'),
    position: z.string().min(1, 'Position is required'),
    income: z.number().min(0, 'Income cannot be negative'),
    employmentProofUrl: z.string().url('Invalid document URL').optional(),
  }).optional(),
  references: z.array(
    z.object({
      name: z.string().min(1, 'Reference name is required'),
      relationship: z.string().min(1, 'Relationship is required'),
      phone: z.string().regex(/^\+?[0-9]{10,15}$/, 'Invalid phone number'),
      email: z.string().email('Invalid email address'),
    })
  ).optional(),
  message: z.string().optional(),
  rejectionReason: z.string().optional(),
});
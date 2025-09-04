import { z } from 'zod';
import { PaymentStatus, PaymentType, PaymentMethod, PaymentGateway } from '../types';

// Payment schema
export const paymentSchema = z.object({
  id: z.string().uuid().optional(),
  bookingId: z.string().uuid().optional(),
  leaseId: z.string().uuid().optional(),
  tenantId: z.string().uuid(),
  landlordId: z.string().uuid(),
  amount: z.number().min(1, 'Amount must be greater than 0'),
  currency: z.string().min(1, 'Currency is required'),
  status: z.nativeEnum(PaymentStatus).optional().default(PaymentStatus.PENDING),
  type: z.nativeEnum(PaymentType),
  method: z.nativeEnum(PaymentMethod).optional(),
  gateway: z.nativeEnum(PaymentGateway),
  gatewayPaymentId: z.string().optional(),
  gatewayOrderId: z.string().optional(),
  description: z.string().optional(),
  metadata: z.record(z.any()).optional(),
  receiptUrl: z.string().url('Invalid receipt URL').optional(),
  refundedAmount: z.number().min(0, 'Refunded amount cannot be negative').optional(),
  refundReason: z.string().optional(),
  taxAmount: z.number().min(0, 'Tax amount cannot be negative').optional(),
  taxPercentage: z.number().min(0, 'Tax percentage cannot be negative').optional(),
  gstNumber: z.string().optional(),
}).refine(
  data => data.bookingId || data.leaseId || data.type === PaymentType.SUBSCRIPTION || data.type === PaymentType.PROMOTION,
  {
    message: 'Either bookingId or leaseId is required for non-subscription and non-promotion payments',
    path: ['bookingId'],
  }
);

// Payment intent schema
export const paymentIntentSchema = z.object({
  id: z.string().uuid().optional(),
  amount: z.number().min(1, 'Amount must be greater than 0'),
  currency: z.string().min(1, 'Currency is required'),
  status: z.nativeEnum(PaymentStatus).optional().default(PaymentStatus.PENDING),
  type: z.nativeEnum(PaymentType),
  gateway: z.nativeEnum(PaymentGateway),
  gatewayPaymentIntentId: z.string().optional(),
  clientSecret: z.string().optional(),
  metadata: z.record(z.any()).optional(),
  expiresAt: z.date(),
});

// Subscription schema
export const subscriptionSchema = z.object({
  id: z.string().uuid().optional(),
  userId: z.string().uuid(),
  planId: z.string().uuid(),
  status: z.enum(['active', 'canceled', 'past_due', 'paused']).optional().default('active'),
  currentPeriodStart: z.date(),
  currentPeriodEnd: z.date(),
  cancelAtPeriodEnd: z.boolean().optional().default(false),
  gateway: z.nativeEnum(PaymentGateway),
  gatewaySubscriptionId: z.string().optional(),
  gatewayCustomerId: z.string().optional(),
  metadata: z.record(z.any()).optional(),
}).refine(
  data => data.currentPeriodEnd > data.currentPeriodStart,
  {
    message: 'Current period end must be after current period start',
    path: ['currentPeriodEnd'],
  }
);

// Subscription plan schema
export const subscriptionPlanSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1, 'Plan name is required'),
  description: z.string().min(1, 'Plan description is required'),
  price: z.number().min(0, 'Price cannot be negative'),
  currency: z.string().min(1, 'Currency is required'),
  interval: z.enum(['monthly', 'yearly']),
  features: z.array(z.string()),
  isActive: z.boolean().optional().default(true),
  metadata: z.record(z.any()).optional(),
});
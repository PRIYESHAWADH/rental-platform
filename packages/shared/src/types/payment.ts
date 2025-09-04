/**
 * Payment-related types for the rental platform
 */

export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
  PARTIALLY_REFUNDED = 'partially_refunded'
}

export enum PaymentType {
  BOOKING = 'booking',
  RENT = 'rent',
  SECURITY_DEPOSIT = 'security_deposit',
  MAINTENANCE = 'maintenance',
  LATE_FEE = 'late_fee',
  REFUND = 'refund',
  SUBSCRIPTION = 'subscription',
  PROMOTION = 'promotion'
}

export enum PaymentMethod {
  CREDIT_CARD = 'credit_card',
  DEBIT_CARD = 'debit_card',
  UPI = 'upi',
  NET_BANKING = 'net_banking',
  WALLET = 'wallet',
  EMI = 'emi'
}

export enum PaymentGateway {
  RAZORPAY = 'razorpay',
  STRIPE = 'stripe'
}

export interface Payment {
  id: string;
  bookingId?: string;
  leaseId?: string;
  tenantId: string;
  landlordId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  type: PaymentType;
  method?: PaymentMethod;
  gateway: PaymentGateway;
  gatewayPaymentId?: string;
  gatewayOrderId?: string;
  description?: string;
  metadata?: Record<string, any>;
  receiptUrl?: string;
  refundedAmount?: number;
  refundReason?: string;
  taxAmount?: number;
  taxPercentage?: number;
  gstNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  type: PaymentType;
  gateway: PaymentGateway;
  gatewayPaymentIntentId?: string;
  clientSecret?: string;
  metadata?: Record<string, any>;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  status: 'active' | 'canceled' | 'past_due' | 'paused';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  gateway: PaymentGateway;
  gatewaySubscriptionId?: string;
  gatewayCustomerId?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  interval: 'monthly' | 'yearly';
  features: string[];
  isActive: boolean;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
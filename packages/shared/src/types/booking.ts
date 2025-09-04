/**
 * Booking-related types for the rental platform
 */

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
  REJECTED = 'rejected'
}

export enum LeaseStatus {
  DRAFT = 'draft',
  PENDING_LANDLORD_SIGNATURE = 'pending_landlord_signature',
  PENDING_TENANT_SIGNATURE = 'pending_tenant_signature',
  ACTIVE = 'active',
  EXPIRED = 'expired',
  TERMINATED = 'terminated'
}

export interface Booking {
  id: string;
  propertyId: string;
  tenantId: string;
  landlordId: string;
  status: BookingStatus;
  startDate: Date;
  endDate: Date;
  monthlyRent: number;
  securityDeposit: number;
  maintenanceFee?: number;
  totalAmount: number;
  paymentStatus: 'pending' | 'partial' | 'completed';
  leaseId?: string;
  cancellationReason?: string;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Lease {
  id: string;
  bookingId: string;
  propertyId: string;
  tenantId: string;
  landlordId: string;
  status: LeaseStatus;
  startDate: Date;
  endDate: Date;
  monthlyRent: number;
  securityDeposit: number;
  maintenanceFee?: number;
  terms: string;
  specialConditions?: string;
  documentUrl: string;
  landlordSignatureUrl?: string;
  landlordSignedAt?: Date;
  tenantSignatureUrl?: string;
  tenantSignedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface RentalApplication {
  id: string;
  propertyId: string;
  tenantId: string;
  status: 'pending' | 'approved' | 'rejected';
  moveInDate: Date;
  leaseDuration: number; // in months
  employmentDetails?: {
    employer: string;
    position: string;
    income: number;
    employmentProofUrl?: string;
  };
  references?: {
    name: string;
    relationship: string;
    phone: string;
    email: string;
  }[];
  message?: string;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
}
/**
 * User-related types for the rental platform
 */

export enum UserRole {
  TENANT = 'tenant',
  LANDLORD = 'landlord',
  ADMIN = 'admin',
  SUPPORT = 'support'
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
  SUSPENDED = 'suspended'
}

export enum KYCStatus {
  NOT_STARTED = 'not_started',
  IN_PROGRESS = 'in_progress',
  VERIFIED = 'verified',
  REJECTED = 'rejected'
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  profilePicture?: string;
  role: UserRole;
  status: UserStatus;
  kycStatus: KYCStatus;
  kycVerificationId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TenantProfile extends UserProfile {
  role: UserRole.TENANT;
  preferences?: {
    moveInDate?: Date;
    budget?: {
      min: number;
      max: number;
    };
    propertyTypes?: string[];
    amenities?: string[];
    locations?: string[];
  };
  employmentDetails?: {
    employer?: string;
    position?: string;
    income?: number;
    employmentProofUrl?: string;
  };
}

export interface LandlordProfile extends UserProfile {
  role: UserRole.LANDLORD;
  businessName?: string;
  taxId?: string;
  bankDetails?: {
    accountNumber: string;
    ifscCode: string;
    accountHolderName: string;
    bankName: string;
  };
  verificationDocuments?: {
    idProofUrl?: string;
    addressProofUrl?: string;
    businessRegistrationUrl?: string;
  };
}

export interface AdminProfile extends UserProfile {
  role: UserRole.ADMIN;
  department?: string;
  permissions?: string[];
}

export interface SupportProfile extends UserProfile {
  role: UserRole.SUPPORT;
  department?: string;
  permissions?: string[];
}

export interface UserAuthData {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
}
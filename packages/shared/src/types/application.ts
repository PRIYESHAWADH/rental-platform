/**
 * Rental application-related types for the rental platform
 */

export enum RentalApplicationStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled'
}

export interface RentalApplication {
  id: string;
  propertyId: string;
  tenantId: string;
  landlordId: string;
  status: RentalApplicationStatus;
  moveInDate: Date;
  leaseTerm: number; // in months
  monthlyIncome: number;
  employmentDetails?: {
    employer: string;
    position: string;
    startDate: Date;
    contactPerson?: string;
    contactPhone?: string;
  };
  references?: Array<{
    name: string;
    relationship: string;
    phone: string;
    email?: string;
  }>;
  documents?: Array<{
    type: string;
    url: string;
    name: string;
    uploadedAt: Date;
  }>;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
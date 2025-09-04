/**
 * Maintenance-related types for the rental platform
 */

export enum MaintenanceRequestStatus {
  PENDING = 'pending',
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum MaintenanceRequestPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  EMERGENCY = 'emergency'
}

export interface MaintenanceRequest {
  id: string;
  propertyId: string;
  tenantId: string;
  landlordId: string;
  title: string;
  description: string;
  status: MaintenanceRequestStatus;
  priority: MaintenanceRequestPriority;
  assignedTo?: string;
  scheduledDate?: Date;
  completedDate?: Date;
  images?: string[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
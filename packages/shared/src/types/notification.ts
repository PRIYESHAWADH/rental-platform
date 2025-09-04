/**
 * Notification-related types for the rental platform
 */

export enum NotificationType {
  BOOKING_REQUEST = 'booking_request',
  BOOKING_CONFIRMED = 'booking_confirmed',
  BOOKING_CANCELLED = 'booking_cancelled',
  PAYMENT_RECEIVED = 'payment_received',
  PAYMENT_DUE = 'payment_due',
  MAINTENANCE_REQUEST = 'maintenance_request',
  MAINTENANCE_UPDATE = 'maintenance_update',
  LEASE_DOCUMENT = 'lease_document',
  MESSAGE = 'message',
  SYSTEM = 'system'
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  data?: Record<string, any>;
  createdAt: Date;
  expiresAt?: Date;
}
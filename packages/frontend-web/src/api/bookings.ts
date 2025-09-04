import client from './client';
import type { Booking } from '../types';

interface BookingResponse {
  booking: Booking;
}

interface BookingsResponse {
  bookings: Booking[];
  total: number;
  page: number;
  limit: number;
}

// Create a new booking
export const createBooking = async (bookingData: {
  propertyId: string;
  startDate: string;
  endDate: string;
}) => {
  return client.post<BookingResponse>('/bookings', bookingData);
};

// Get all bookings for the current user (as tenant or landlord)
export const getMyBookings = async (status?: string) => {
  const url = status ? `/bookings/my-bookings?status=${status}` : '/bookings/my-bookings';
  return client.get<BookingsResponse>(url);
};

// Get a single booking by ID
export const getBookingById = async (id: string) => {
  return client.get<BookingResponse>(`/bookings/${id}`);
};

// Update booking status (for landlords: approve/reject)
export const updateBookingStatus = async (id: string, status: 'approved' | 'rejected') => {
  return client.patch<BookingResponse>(`/bookings/${id}/status`, { status });
};

// Cancel a booking (for tenants)
export const cancelBooking = async (id: string) => {
  return client.patch<BookingResponse>(`/bookings/${id}/cancel`);
};

// Get bookings for a specific property (for landlords)
export const getPropertyBookings = async (propertyId: string, status?: string) => {
  const url = status 
    ? `/bookings/property/${propertyId}?status=${status}` 
    : `/bookings/property/${propertyId}`;
  return client.get<BookingsResponse>(url);
};
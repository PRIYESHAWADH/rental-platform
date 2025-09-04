import { create } from 'zustand';
import { bookingsApi } from '../api';
import type { Booking } from '../types';

interface BookingsState {
  bookings: Booking[];
  currentBooking: Booking | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchUserBookings: () => Promise<void>;
  fetchBookingById: (id: string) => Promise<void>;
  createBooking: (bookingData: {
    propertyId: string;
    startDate: string;
    endDate: string;
  }) => Promise<Booking>;
  cancelBooking: (id: string) => Promise<void>;
  clearError: () => void;
}

export const useBookingsStore = create<BookingsState>((set, get) => ({
  bookings: [],
  currentBooking: null,
  loading: false,
  error: null,
  
  fetchUserBookings: async () => {
    set({ loading: true, error: null });
    
    try {
      const response = await bookingsApi.getMyBookings();
      set({ bookings: response.bookings, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch bookings', 
        loading: false 
      });
    }
  },
  
  fetchBookingById: async (id: string) => {
    set({ loading: true, error: null });
    
    try {
      const response = await bookingsApi.getBookingById(id);
      set({ currentBooking: response.booking, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch booking details', 
        loading: false 
      });
    }
  },
  
  createBooking: async (bookingData) => {
    set({ loading: true, error: null });
    
    try {
      const response = await bookingsApi.createBooking(bookingData);
      
      // Update bookings list with the new booking
      const updatedBookings = [...get().bookings, response.booking];
      set({ bookings: updatedBookings, loading: false });
      
      return response.booking;
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create booking', 
        loading: false 
      });
      throw error;
    }
  },
  
  cancelBooking: async (id: string) => {
    set({ loading: true, error: null });
    
    try {
      await bookingsApi.cancelBooking(id);
      
      // Update the booking status in the list
      const updatedBookings = get().bookings.map(booking => 
        booking.id === id ? { ...booking, status: 'cancelled' as const } : booking
      );
      
      // Also update currentBooking if it's the one being cancelled
      const currentBooking = get().currentBooking;
      if (currentBooking && currentBooking.id === id) {
        set({ 
          currentBooking: { ...currentBooking, status: 'cancelled' as const },
          bookings: updatedBookings,
          loading: false 
        });
      } else {
        set({ bookings: updatedBookings, loading: false });
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to cancel booking', 
        loading: false 
      });
    }
  },
  
  clearError: () => {
    set({ error: null });
  }
}));
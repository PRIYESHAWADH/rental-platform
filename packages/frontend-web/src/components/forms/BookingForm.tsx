import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useBookingsStore, useAuthStore } from '../../store';
import type { Property } from '../../types';

// Form validation schema
const bookingSchema = z.object({
  checkInDate: z.string().min(1, { message: 'Check-in date is required' }),
  checkOutDate: z.string().min(1, { message: 'Check-out date is required' }),
  guests: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0 && Number(val) <= 20, {
    message: 'Number of guests must be between 1 and 20',
  }),
}).refine(
  (data) => new Date(data.checkInDate) < new Date(data.checkOutDate),
  {
    message: 'Check-out date must be after check-in date',
    path: ['checkOutDate'],
  }
);

type BookingFormValues = z.infer<typeof bookingSchema>;

interface BookingFormProps {
  property: Property;
}

export const BookingForm = ({ property }: BookingFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { createBooking } = useBookingsStore();
  const { isAuthenticated } = useAuthStore();

  // Get tomorrow's date for minimum check-in date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  // Get date 2 days from now for minimum check-out date
  const dayAfterTomorrow = new Date();
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
  const dayAfterTomorrowStr = dayAfterTomorrow.toISOString().split('T')[0];

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      checkInDate: tomorrowStr,
      checkOutDate: dayAfterTomorrowStr,
      guests: '1',
    },
  });

  const checkInDate = watch('checkInDate');
  
  // Calculate minimum check-out date (day after check-in)
  const minCheckOutDate = checkInDate ? new Date(checkInDate) : new Date(tomorrowStr);
  minCheckOutDate.setDate(minCheckOutDate.getDate() + 1);
  const minCheckOutDateStr = minCheckOutDate.toISOString().split('T')[0];

  // Calculate booking details
  const calculateBookingDetails = (formData: BookingFormValues) => {
    const checkIn = new Date(formData.checkInDate);
    const checkOut = new Date(formData.checkOutDate);
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    
    const subtotal = property.price * nights;
    const cleaningFee = Math.round(property.price * 0.1); // 10% of one night
    const serviceFee = Math.round(subtotal * 0.12); // 12% of subtotal
    const total = subtotal + cleaningFee + serviceFee;
    
    return {
      nights,
      subtotal,
      cleaningFee,
      serviceFee,
      total,
    };
  };

  const bookingDetails = calculateBookingDetails({
    checkInDate: watch('checkInDate') || tomorrowStr,
    checkOutDate: watch('checkOutDate') || dayAfterTomorrowStr,
    guests: watch('guests') || '1',
  });

  const onSubmit = async (data: BookingFormValues) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/properties/${property.id}` } });
      return;
    }

    setIsSubmitting(true);
    setError(null);
    
    try {
      await createBooking({
        propertyId: property.id,
        startDate: data.checkInDate,
        endDate: data.checkOutDate,
      });
      
      navigate('/dashboard', { state: { tab: 'bookings', message: 'Booking created successfully!' } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <h3 className="text-xl font-semibold mb-4">${property.price} <span className="text-gray-500 text-base font-normal">night</span></h3>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-2 border border-gray-300 rounded-lg overflow-hidden">
          <div className="p-3 border-r border-b border-gray-300">
            <label htmlFor="checkInDate" className="block text-xs font-medium text-gray-700">CHECK-IN</label>
            <input
              type="date"
              id="checkInDate"
              min={tomorrowStr}
              className="w-full border-none p-0 focus:ring-0 text-gray-900"
              {...register('checkInDate')}
            />
          </div>
          <div className="p-3 border-b border-gray-300">
            <label htmlFor="checkOutDate" className="block text-xs font-medium text-gray-700">CHECKOUT</label>
            <input
              type="date"
              id="checkOutDate"
              min={minCheckOutDateStr}
              className="w-full border-none p-0 focus:ring-0 text-gray-900"
              {...register('checkOutDate')}
            />
          </div>
          <div className="p-3 col-span-2">
            <label htmlFor="guests" className="block text-xs font-medium text-gray-700">GUESTS</label>
            <select
              id="guests"
              className="w-full border-none p-0 focus:ring-0 text-gray-900"
              {...register('guests')}
            >
              {[...Array(10)].map((_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1} {i === 0 ? 'guest' : 'guests'}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        {errors.checkInDate && <p className="text-red-500 text-sm">{errors.checkInDate.message}</p>}
        {errors.checkOutDate && <p className="text-red-500 text-sm">{errors.checkOutDate.message}</p>}
        {errors.guests && <p className="text-red-500 text-sm">{errors.guests.message}</p>}
        
        <div className="space-y-2 mt-4">
          <div className="flex justify-between">
            <p className="text-gray-700">${property.price} x {bookingDetails.nights} nights</p>
            <p className="text-gray-700">${bookingDetails.subtotal}</p>
          </div>
          <div className="flex justify-between">
            <p className="text-gray-700">Cleaning fee</p>
            <p className="text-gray-700">${bookingDetails.cleaningFee}</p>
          </div>
          <div className="flex justify-between">
            <p className="text-gray-700">Service fee</p>
            <p className="text-gray-700">${bookingDetails.serviceFee}</p>
          </div>
          <div className="flex justify-between pt-4 border-t border-gray-300 font-semibold">
            <p>Total</p>
            <p>${bookingDetails.total}</p>
          </div>
        </div>
        
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-primary-600 text-white py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:bg-primary-400"
        >
          {isSubmitting ? 'Booking...' : 'Reserve'}
        </button>
        
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        
        <p className="text-center text-gray-500 text-sm mt-2">
          You won't be charged yet
        </p>
      </form>
    </div>
  );
};
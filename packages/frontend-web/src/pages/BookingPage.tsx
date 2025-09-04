import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useBookingsStore, useAuthStore } from '../stores';
import type { Booking } from '../types';

const BookingPage = () => {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { fetchBookingById, cancelBooking } = useBookingsStore();
  const { isAuthenticated, checkAuth } = useAuthStore();

  useEffect(() => {
    const fetchBooking = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        setError(null);
        await fetchBookingById(id);
        const currentBooking = useBookingsStore.getState().currentBooking;
        if (currentBooking) {
          setBooking(currentBooking);
        }
      } catch (error: any) {
        setError(error.message || 'Failed to fetch booking details');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
    if (isAuthenticated) {
      fetchBooking();
    }
  }, [id, fetchBookingById, isAuthenticated, checkAuth]);

  const handleCancelBooking = async () => {
    if (!booking || !id) return;
    
    if (window.confirm('Are you sure you want to cancel this booking? This action cannot be undone.')) {
      try {
        setLoading(true);
        await cancelBooking(id);
        navigate('/dashboard');
      } catch (error: any) {
        setError(error.message || 'Failed to cancel booking');
        setLoading(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto flex h-64 items-center justify-center px-4">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-3xl rounded-lg bg-red-50 p-6 text-center">
          <h2 className="mb-4 text-xl font-semibold text-red-700">Error</h2>
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 rounded-md bg-primary-600 px-4 py-2 text-white hover:bg-primary-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-3xl rounded-lg bg-yellow-50 p-6 text-center">
          <h2 className="mb-4 text-xl font-semibold text-yellow-700">Booking Not Found</h2>
          <p className="text-yellow-600">The booking you're looking for doesn't exist or you don't have permission to view it.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 rounded-md bg-primary-600 px-4 py-2 text-white hover:bg-primary-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Calculate booking status
  const now = new Date();
  const checkInDate = new Date(booking.checkInDate);
  const checkOutDate = new Date(booking.checkOutDate);
  
  let status = 'Upcoming';
  if (booking.status === 'cancelled') {
    status = 'Cancelled';
  } else if (now > checkOutDate) {
    status = 'Completed';
  } else if (now >= checkInDate && now <= checkOutDate) {
    status = 'Active';
  }

  // Calculate number of nights
  const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Booking Details</h1>
          <Link
            to="/dashboard"
            className="rounded-md bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
          >
            Back to Dashboard
          </Link>
        </div>

        <div className="overflow-hidden rounded-lg bg-white shadow">
          {/* Booking Status Banner */}
          <div className={`px-6 py-3 text-white ${
            status === 'Active' ? 'bg-green-600' :
            status === 'Upcoming' ? 'bg-blue-600' :
            status === 'Completed' ? 'bg-gray-600' : 'bg-red-600'
          }`}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Status: {status}</h2>
              <div className="text-sm">
                Booking ID: {booking.id.substring(0, 8)}
              </div>
            </div>
          </div>

          {/* Property Info */}
          <div className="border-b border-gray-200 px-6 py-4">
            <div className="flex flex-col md:flex-row md:items-center md:space-x-4">
              {booking.property.images && booking.property.images.length > 0 && (
                <img
                  src={booking.property.images[0]}
                  alt={booking.property.title}
                  className="mb-4 h-48 w-full rounded-md object-cover md:mb-0 md:h-32 md:w-48"
                />
              )}
              <div>
                <h3 className="text-xl font-semibold">{booking.property.title}</h3>
                <p className="text-gray-600">
                  {booking.property.address}, {booking.property.city}, {booking.property.state}, {booking.property.country}
                </p>
                <Link
                  to={`/properties/${booking.property.id}`}
                  className="mt-2 inline-block text-sm font-medium text-primary-600 hover:text-primary-700"
                >
                  View Property
                </Link>
              </div>
            </div>
          </div>

          {/* Booking Details */}
          <div className="grid grid-cols-1 gap-6 px-6 py-4 md:grid-cols-2">
            <div>
              <h3 className="mb-4 text-lg font-semibold">Booking Information</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Check-in:</span>
                  <span className="font-medium">{new Date(booking.checkInDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Check-out:</span>
                  <span className="font-medium">{new Date(booking.checkOutDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Guests:</span>
                  <span className="font-medium">{booking.guests}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Nights:</span>
                  <span className="font-medium">{nights}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Booking Date:</span>
                  <span className="font-medium">{new Date(booking.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-4 text-lg font-semibold">Payment Information</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Price per night:</span>
                  <span className="font-medium">${booking.property.price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total nights:</span>
                  <span className="font-medium">{nights}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Cleaning fee:</span>
                  <span className="font-medium">${booking.cleaningFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Service fee:</span>
                  <span className="font-medium">${booking.serviceFee.toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex justify-between font-semibold">
                    <span>Total:</span>
                    <span>${booking.totalPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="bg-gray-50 px-6 py-4">
            <div className="flex flex-col space-y-3 sm:flex-row sm:justify-end sm:space-x-3 sm:space-y-0">
              {status === 'Upcoming' && (
                <button
                  onClick={handleCancelBooking}
                  className="rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                  disabled={loading}
                >
                  {loading ? 'Processing...' : 'Cancel Booking'}
                </button>
              )}
              <Link
                to={`/dashboard`}
                className="rounded-md bg-gray-800 px-4 py-2 text-center text-white hover:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
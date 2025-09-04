import { Router } from 'express';
import bookingController from '../controllers/booking.controller';
import { authMiddleware } from '../middleware/authMiddleware';
import { validationMiddleware } from '../middleware/validationMiddleware';
import { validationSchemas } from '../utils/validation';

const router = Router();

/**
 * @route   GET /api/bookings
 * @desc    Get all bookings (admin only)
 * @access  Private (Admin)
 */
router.get(
  '/',
  authMiddleware,
  bookingController.getAllBookings
);

/**
 * @route   GET /api/bookings/user
 * @desc    Get current user's bookings
 * @access  Private
 */
router.get(
  '/user',
  authMiddleware,
  bookingController.getUserBookings
);

/**
 * @route   GET /api/bookings/property/:propertyId
 * @desc    Get bookings for a specific property
 * @access  Private (Property Owner)
 */
router.get(
  '/property/:propertyId',
  authMiddleware,
  validationMiddleware(validationSchemas.booking.propertyBookings),
  bookingController.getPropertyBookings
);

/**
 * @route   GET /api/bookings/:id
 * @desc    Get booking by ID
 * @access  Private
 */
router.get(
  '/:id',
  authMiddleware,
  validationMiddleware(validationSchemas.booking.id),
  bookingController.getBookingById
);

/**
 * @route   POST /api/bookings
 * @desc    Create new booking
 * @access  Private
 */
router.post(
  '/',
  authMiddleware,
  validationMiddleware(validationSchemas.booking.create),
  bookingController.createBooking
);

/**
 * @route   PUT /api/bookings/:id
 * @desc    Update booking
 * @access  Private
 */
router.put(
  '/:id',
  authMiddleware,
  validationMiddleware(validationSchemas.booking.update),
  bookingController.updateBooking
);

/**
 * @route   PATCH /api/bookings/:id/status
 * @desc    Update booking status
 * @access  Private
 */
router.patch(
  '/:id/status',
  authMiddleware,
  validationMiddleware(validationSchemas.booking.updateStatus),
  bookingController.updateBookingStatus
);

/**
 * @route   DELETE /api/bookings/:id
 * @desc    Cancel booking
 * @access  Private
 */
router.delete(
  '/:id',
  authMiddleware,
  validationMiddleware(validationSchemas.booking.id),
  bookingController.cancelBooking
);

/**
 * @route   GET /api/bookings/upcoming
 * @desc    Get upcoming bookings
 * @access  Private
 */
router.get(
  '/upcoming',
  authMiddleware,
  bookingController.getUpcomingBookings
);

/**
 * @route   GET /api/bookings/past
 * @desc    Get past bookings
 * @access  Private
 */
router.get(
  '/past',
  authMiddleware,
  bookingController.getPastBookings
);

/**
 * @route   POST /api/bookings/:id/extend
 * @desc    Extend booking duration
 * @access  Private
 */
router.post(
  '/:id/extend',
  authMiddleware,
  validationMiddleware(validationSchemas.booking.extend),
  bookingController.extendBooking
);

/**
 * @route   GET /api/bookings/calendar
 * @desc    Get booking calendar
 * @access  Private
 */
router.get(
  '/calendar',
  authMiddleware,
  bookingController.getBookingCalendar
);

/**
 * @route   POST /api/bookings/:id/early-checkout
 * @desc    Request early checkout
 * @access  Private
 */
router.post(
  '/:id/early-checkout',
  authMiddleware,
  validationMiddleware(validationSchemas.booking.earlyCheckout),
  bookingController.requestEarlyCheckout
);

/**
 * @route   GET /api/bookings/history
 * @desc    Get booking history
 * @access  Private
 */
router.get(
  '/history',
  authMiddleware,
  bookingController.getBookingHistory
);

/**
 * @route   GET /api/bookings/statistics
 * @desc    Get booking statistics
 * @access  Private
 */
router.get(
  '/statistics',
  authMiddleware,
  bookingController.getBookingStatistics
);

export default router;
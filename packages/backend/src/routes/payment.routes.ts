import { Router } from 'express';
import paymentController from '../controllers/payment.controller';
import { authMiddleware } from '../middleware/authMiddleware';
import { validationMiddleware } from '../middleware/validationMiddleware';
import { validationSchemas } from '../utils/validation';

const router = Router();

/**
 * @route   GET /api/payments
 * @desc    Get all payments (admin only)
 * @access  Private (Admin)
 */
router.get(
  '/',
  authMiddleware,
  paymentController.getAllPayments
);

/**
 * @route   GET /api/payments/user
 * @desc    Get current user's payments
 * @access  Private
 */
router.get(
  '/user',
  authMiddleware,
  paymentController.getUserPayments
);

/**
 * @route   GET /api/payments/booking/:bookingId
 * @desc    Get payments for a specific booking
 * @access  Private
 */
router.get(
  '/booking/:bookingId',
  authMiddleware,
  paymentController.getBookingPayments
);

/**
 * @route   GET /api/payments/:id
 * @desc    Get payment by ID
 * @access  Private
 */
router.get(
  '/:id',
  authMiddleware,
  validationMiddleware(validationSchemas.payment.id),
  paymentController.getPaymentById
);

/**
 * @route   POST /api/payments
 * @desc    Create new payment
 * @access  Private
 */
router.post(
  '/',
  authMiddleware,
  validationMiddleware(validationSchemas.payment.create),
  paymentController.createPayment
);

/**
 * @route   POST /api/payments/:id/process
 * @desc    Process payment
 * @access  Private
 */
router.post(
  '/:id/process',
  authMiddleware,
  validationMiddleware(validationSchemas.payment.process),
  paymentController.processPayment
);

/**
 * @route   POST /api/payments/:id/refund
 * @desc    Refund payment
 * @access  Private
 */
router.post(
  '/:id/refund',
  authMiddleware,
  validationMiddleware(validationSchemas.payment.refund),
  paymentController.refundPayment
);

/**
 * @route   POST /api/payments/intent
 * @desc    Create payment intent
 * @access  Private
 */
router.post(
  '/intent',
  authMiddleware,
  paymentController.createPaymentIntent
);

/**
 * @route   POST /api/payments/confirm
 * @desc    Confirm payment
 * @access  Private
 */
router.post(
  '/confirm',
  authMiddleware,
  paymentController.confirmPayment
);

/**
 * @route   GET /api/payments/methods
 * @desc    Get user's payment methods
 * @access  Private
 */
router.get(
  '/methods',
  authMiddleware,
  paymentController.getPaymentMethods
);

/**
 * @route   POST /api/payments/methods
 * @desc    Add payment method
 * @access  Private
 */
router.post(
  '/methods',
  authMiddleware,
  paymentController.addPaymentMethod
);

/**
 * @route   DELETE /api/payments/methods/:id
 * @desc    Remove payment method
 * @access  Private
 */
router.delete(
  '/methods/:id',
  authMiddleware,
  paymentController.removePaymentMethod
);

/**
 * @route   PATCH /api/payments/methods/:id/default
 * @desc    Set default payment method
 * @access  Private
 */
router.patch(
  '/methods/:id/default',
  authMiddleware,
  paymentController.setDefaultPaymentMethod
);

/**
 * @route   POST /api/payments/webhook
 * @desc    Handle payment webhook
 * @access  Public
 */
router.post(
  '/webhook',
  paymentController.handlePaymentWebhook
);

/**
 * @route   GET /api/payments/:id/invoice
 * @desc    Get payment invoice
 * @access  Private
 */
router.get(
  '/:id/invoice',
  authMiddleware,
  validationMiddleware(validationSchemas.payment.id),
  paymentController.getPaymentInvoice
);

/**
 * @route   GET /api/payments/:id/receipt
 * @desc    Download payment receipt
 * @access  Private
 */
router.get(
  '/:id/receipt',
  authMiddleware,
  validationMiddleware(validationSchemas.payment.id),
  paymentController.downloadPaymentReceipt
);

/**
 * @route   GET /api/payments/statistics
 * @desc    Get payment statistics
 * @access  Private
 */
router.get(
  '/statistics',
  authMiddleware,
  paymentController.getPaymentStatistics
);

export default router;
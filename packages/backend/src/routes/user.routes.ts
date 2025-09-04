import { Router } from 'express';
import userController from '../controllers/user.controller';
import { authMiddleware } from '../middleware/authMiddleware';
import { validationMiddleware } from '../middleware/validationMiddleware';
import { validationSchemas } from '../utils/validation';

const router = Router();

/**
 * @route   GET /api/users
 * @desc    Get all users (admin only)
 * @access  Private (Admin)
 */
router.get(
  '/',
  authMiddleware,
  userController.getAllUsers
);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private
 */
router.get(
  '/:id',
  authMiddleware,
  validationMiddleware(validationSchemas.base.id),
  userController.getUserById
);

/**
 * @route   GET /api/users/email/:email
 * @desc    Get user by email
 * @access  Private (Admin)
 */
router.get(
  '/email/:email',
  authMiddleware,
  userController.getUserByEmail
);

/**
 * @route   PUT /api/users/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put(
  '/profile',
  authMiddleware,
  validationMiddleware(validationSchemas.user.updateProfile),
  userController.updateUserProfile
);

/**
 * @route   PUT /api/users/tenant-profile
 * @desc    Update tenant profile
 * @access  Private
 */
router.put(
  '/tenant-profile',
  authMiddleware,
  validationMiddleware(validationSchemas.user.updateTenantProfile),
  userController.updateTenantProfile
);

/**
 * @route   PUT /api/users/landlord-profile
 * @desc    Update landlord profile
 * @access  Private
 */
router.put(
  '/landlord-profile',
  authMiddleware,
  validationMiddleware(validationSchemas.user.updateLandlordProfile),
  userController.updateLandlordProfile
);

/**
 * @route   POST /api/users/profile-image
 * @desc    Upload profile image
 * @access  Private
 */
router.post(
  '/profile-image',
  authMiddleware,
  userController.uploadProfileImage
);

/**
 * @route   POST /api/users/change-password
 * @desc    Change user password
 * @access  Private
 */
router.post(
  '/change-password',
  authMiddleware,
  validationMiddleware(validationSchemas.user.changePassword),
  userController.changePassword
);

/**
 * @route   PATCH /api/users/:id/status
 * @desc    Update user status (admin only)
 * @access  Private (Admin)
 */
router.patch(
  '/:id/status',
  authMiddleware,
  validationMiddleware(validationSchemas.admin.updateUserStatus),
  userController.updateUserStatus
);

/**
 * @route   PATCH /api/users/:id/kyc
 * @desc    Update user KYC status (admin only)
 * @access  Private (Admin)
 */
router.patch(
  '/:id/kyc',
  authMiddleware,
  validationMiddleware(validationSchemas.admin.updateUserKyc),
  userController.updateUserKycStatus
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user (admin only)
 * @access  Private (Admin)
 */
router.delete(
  '/:id',
  authMiddleware,
  validationMiddleware(validationSchemas.base.id),
  userController.deleteUser
);

/**
 * @route   GET /api/users/statistics
 * @desc    Get user statistics
 * @access  Private (Admin)
 */
router.get(
  '/statistics',
  authMiddleware,
  userController.getUserStatistics
);

/**
 * @route   POST /api/users/verify-email
 * @desc    Verify email
 * @access  Public
 */
router.post(
  '/verify-email',
  validationMiddleware(validationSchemas.user.verifyEmail),
  userController.verifyEmail
);

/**
 * @route   POST /api/users/verify-phone
 * @desc    Verify phone
 * @access  Private
 */
router.post(
  '/verify-phone',
  authMiddleware,
  validationMiddleware(validationSchemas.user.verifyPhone),
  userController.verifyPhone
);

/**
 * @route   POST /api/users/send-email-verification
 * @desc    Send email verification
 * @access  Private
 */
router.post(
  '/send-email-verification',
  authMiddleware,
  userController.sendEmailVerification
);

/**
 * @route   POST /api/users/send-phone-verification
 * @desc    Send phone verification
 * @access  Private
 */
router.post(
  '/send-phone-verification',
  authMiddleware,
  userController.sendPhoneVerification
);

/**
 * @route   GET /api/users/preferences
 * @desc    Get user preferences
 * @access  Private
 */
router.get(
  '/preferences',
  authMiddleware,
  userController.getUserPreferences
);

/**
 * @route   PUT /api/users/preferences
 * @desc    Update user preferences
 * @access  Private
 */
router.put(
  '/preferences',
  authMiddleware,
  userController.updateUserPreferences
);

/**
 * @route   GET /api/users/activity
 * @desc    Get user activity
 * @access  Private
 */
router.get(
  '/activity',
  authMiddleware,
  userController.getUserActivity
);

/**
 * @route   GET /api/users/dashboard
 * @desc    Get user dashboard
 * @access  Private
 */
router.get(
  '/dashboard',
  authMiddleware,
  userController.getUserDashboard
);

/**
 * @route   GET /api/users/roles
 * @desc    Get user roles
 * @access  Public
 */
router.get(
  '/roles',
  userController.getUserRoles
);

/**
 * @route   GET /api/users/statuses
 * @desc    Get user statuses
 * @access  Public
 */
router.get(
  '/statuses',
  userController.getUserStatuses
);

/**
 * @route   GET /api/users/kyc-statuses
 * @desc    Get KYC statuses
 * @access  Public
 */
router.get(
  '/kyc-statuses',
  userController.getKycStatuses
);

export default router;
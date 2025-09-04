import { Router } from 'express';
import authController from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/authMiddleware';
import { validationMiddleware } from '../middleware/validationMiddleware';
import { validationSchemas } from '../utils/validation';
import { rateLimiter } from '../middleware/rateLimiter';

const router = Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post(
  '/register',
  rateLimiter,
  validationMiddleware(validationSchemas.user.register),
  authController.register
);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post(
  '/login',
  rateLimiter,
  validationMiddleware(validationSchemas.user.login),
  authController.login
);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post(
  '/logout',
  authMiddleware,
  authController.logout
);

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token
 * @access  Public
 */
router.post(
  '/refresh',
  rateLimiter,
  authController.refreshToken
);

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Send password reset email
 * @access  Public
 */
router.post(
  '/forgot-password',
  rateLimiter,
  validationMiddleware(validationSchemas.user.forgotPassword),
  authController.forgotPassword
);

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password with token
 * @access  Public
 */
router.post(
  '/reset-password',
  rateLimiter,
  validationMiddleware(validationSchemas.user.resetPassword),
  authController.resetPassword
);

/**
 * @route   POST /api/auth/verify-email
 * @desc    Verify email with token
 * @access  Public
 */
router.post(
  '/verify-email',
  rateLimiter,
  validationMiddleware(validationSchemas.user.verifyEmail),
  authController.verifyEmail
);

/**
 * @route   POST /api/auth/resend-verification
 * @desc    Resend email verification
 * @access  Private
 */
router.post(
  '/resend-verification',
  authMiddleware,
  rateLimiter,
  authController.resendEmailVerification
);

/**
 * @route   POST /api/auth/verify-phone
 * @desc    Verify phone number with code
 * @access  Private
 */
router.post(
  '/verify-phone',
  authMiddleware,
  rateLimiter,
  validationMiddleware(validationSchemas.user.verifyPhone),
  authController.verifyPhone
);

/**
 * @route   POST /api/auth/resend-phone-verification
 * @desc    Resend phone verification code
 * @access  Private
 */
router.post(
  '/resend-phone-verification',
  authMiddleware,
  rateLimiter,
  authController.resendPhoneVerification
);

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get(
  '/me',
  authMiddleware,
  authController.getCurrentUser
);

/**
 * @route   PUT /api/auth/me
 * @desc    Update current user profile
 * @access  Private
 */
router.put(
  '/me',
  authMiddleware,
  validationMiddleware(validationSchemas.user.updateProfile),
  authController.updateProfile
);

/**
 * @route   POST /api/auth/change-password
 * @desc    Change user password
 * @access  Private
 */
router.post(
  '/change-password',
  authMiddleware,
  rateLimiter,
  validationMiddleware(validationSchemas.user.changePassword),
  authController.changePassword
);

/**
 * @route   POST /api/auth/delete-account
 * @desc    Delete user account
 * @access  Private
 */
router.post(
  '/delete-account',
  authMiddleware,
  rateLimiter,
  authController.deleteAccount
);

/**
 * @route   GET /api/auth/sessions
 * @desc    Get user active sessions
 * @access  Private
 */
router.get(
  '/sessions',
  authMiddleware,
  authController.getActiveSessions
);

/**
 * @route   DELETE /api/auth/sessions/:sessionId
 * @desc    Revoke specific session
 * @access  Private
 */
router.delete(
  '/sessions/:sessionId',
  authMiddleware,
  authController.revokeSession
);

/**
 * @route   DELETE /api/auth/sessions
 * @desc    Revoke all sessions except current
 * @access  Private
 */
router.delete(
  '/sessions',
  authMiddleware,
  authController.revokeAllSessions
);

/**
 * @route   POST /api/auth/2fa/enable
 * @desc    Enable two-factor authentication
 * @access  Private
 */
router.post(
  '/2fa/enable',
  authMiddleware,
  rateLimiter,
  authController.enable2FA
);

/**
 * @route   POST /api/auth/2fa/verify
 * @desc    Verify two-factor authentication
 * @access  Private
 */
router.post(
  '/2fa/verify',
  authMiddleware,
  rateLimiter,
  authController.verify2FA
);

/**
 * @route   POST /api/auth/2fa/disable
 * @desc    Disable two-factor authentication
 * @access  Private
 */
router.post(
  '/2fa/disable',
  authMiddleware,
  rateLimiter,
  authController.disable2FA
);

/**
 * @route   GET /api/auth/2fa/qr
 * @desc    Get 2FA QR code
 * @access  Private
 */
router.get(
  '/2fa/qr',
  authMiddleware,
  authController.get2FAQRCode
);

/**
 * @route   POST /api/auth/social/google
 * @desc    Google OAuth login
 * @access  Public
 */
router.post(
  '/social/google',
  rateLimiter,
  authController.googleOAuth
);

/**
 * @route   POST /api/auth/social/facebook
 * @desc    Facebook OAuth login
 * @access  Public
 */
router.post(
  '/social/facebook',
  rateLimiter,
  authController.facebookOAuth
);

/**
 * @route   POST /api/auth/social/apple
 * @desc    Apple OAuth login
 * @access  Public
 */
router.post(
  '/social/apple',
  rateLimiter,
  authController.appleOAuth
);

/**
 * @route   GET /api/auth/oauth/:provider/callback
 * @desc    OAuth callback handler
 * @access  Public
 */
router.get(
  '/oauth/:provider/callback',
  authController.oauthCallback
);

/**
 * @route   POST /api/auth/impersonate/:userId
 * @desc    Impersonate user (admin only)
 * @access  Private (Admin)
 */
router.post(
  '/impersonate/:userId',
  authMiddleware,
  authController.impersonateUser
);

/**
 * @route   POST /api/auth/stop-impersonation
 * @desc    Stop impersonating user
 * @access  Private
 */
router.post(
  '/stop-impersonation',
  authMiddleware,
  authController.stopImpersonation
);

export default router;
import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { ApiError } from '../utils/apiError';
import { loginSchema, registerSchema, passwordResetRequestSchema, passwordResetSchema } from 'shared/src/schemas/user';

export class AuthController {
  // Additional methods for the controller
  public resendEmailVerification = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return next(new ApiError('Unauthorized', 401));
      }
      
      // Resend email verification using auth service
      await authService.resendEmailVerification(userId);
      
      // Return response
      res.status(200).json({
        success: true,
        message: 'Verification email sent successfully',
      });
    } catch (error) {
      next(error);
    }
  };
  
  public verifyPhone = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { code } = req.body;
      const userId = req.user?.id;
      
      if (!userId) {
        return next(new ApiError('Unauthorized', 401));
      }
      
      if (!code) {
        return next(new ApiError('Verification code is required', 400));
      }
      
      // Verify phone using auth service
      await authService.verifyPhone(userId, code);
      
      // Return response
      res.status(200).json({
        success: true,
        message: 'Phone verified successfully',
      });
    } catch (error) {
      next(error);
    }
  };
  
  public resendPhoneVerification = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return next(new ApiError('Unauthorized', 401));
      }
      
      // Resend phone verification using auth service
      await authService.resendPhoneVerification(userId);
      
      // Return response
      res.status(200).json({
        success: true,
        message: 'Verification code sent successfully',
      });
    } catch (error) {
      next(error);
    }
  };
  
  public updateProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return next(new ApiError('Unauthorized', 401));
      }
      
      // Update profile using auth service
      const updatedUser = await authService.updateProfile(userId, req.body);
      
      // Return response
      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: updatedUser,
      });
    } catch (error) {
      next(error);
    }
  };
  
  public deleteAccount = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return next(new ApiError('Unauthorized', 401));
      }
      
      // Delete account using auth service
      await authService.deleteAccount(userId);
      
      // Return response
      res.status(200).json({
        success: true,
        message: 'Account deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };
  
  public getActiveSessions = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return next(new ApiError('Unauthorized', 401));
      }
      
      // Get active sessions using auth service
      const sessions = await authService.getActiveSessions(userId);
      
      // Return response
      res.status(200).json({
        success: true,
        data: sessions,
      });
    } catch (error) {
      next(error);
    }
  };
  
  public revokeSession = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const { sessionId } = req.params;
      
      if (!userId) {
        return next(new ApiError('Unauthorized', 401));
      }
      
      if (!sessionId) {
        return next(new ApiError('Session ID is required', 400));
      }
      
      // Revoke session using auth service
      await authService.revokeSession(userId, sessionId);
      
      // Return response
      res.status(200).json({
        success: true,
        message: 'Session revoked successfully',
      });
    } catch (error) {
      next(error);
    }
  };
  
  public revokeAllSessions = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const currentSessionId = req.sessionId;
      
      if (!userId) {
        return next(new ApiError('Unauthorized', 401));
      }
      
      // Revoke all sessions except current using auth service
      await authService.revokeAllSessions(userId, currentSessionId);
      
      // Return response
      res.status(200).json({
        success: true,
        message: 'All sessions revoked successfully',
      });
    } catch (error) {
      next(error);
    }
  };
  
  public enable2FA = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return next(new ApiError('Unauthorized', 401));
      }
      
      // Enable 2FA using auth service
      const result = await authService.enable2FA(userId);
      
      // Return response
      res.status(200).json({
        success: true,
        message: '2FA enabled successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
  
  public verify2FA = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const { code } = req.body;
      
      if (!userId) {
        return next(new ApiError('Unauthorized', 401));
      }
      
      if (!code) {
        return next(new ApiError('Verification code is required', 400));
      }
      
      // Verify 2FA using auth service
      await authService.verify2FA(userId, code);
      
      // Return response
      res.status(200).json({
        success: true,
        message: '2FA verified successfully',
      });
    } catch (error) {
      next(error);
    }
  };
  
  public disable2FA = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const { code } = req.body;
      
      if (!userId) {
        return next(new ApiError('Unauthorized', 401));
      }
      
      if (!code) {
        return next(new ApiError('Verification code is required', 400));
      }
      
      // Disable 2FA using auth service
      await authService.disable2FA(userId, code);
      
      // Return response
      res.status(200).json({
        success: true,
        message: '2FA disabled successfully',
      });
    } catch (error) {
      next(error);
    }
  };
  
  public get2FAQRCode = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return next(new ApiError('Unauthorized', 401));
      }
      
      // Get 2FA QR code using auth service
      const qrCode = await authService.get2FAQRCode(userId);
      
      // Return response
      res.status(200).json({
        success: true,
        data: qrCode,
      });
    } catch (error) {
      next(error);
    }
  };
  
  public googleOAuth = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { token } = req.body;
      
      if (!token) {
        return next(new ApiError('Google token is required', 400));
      }
      
      // Process Google OAuth using auth service
      const result = await authService.googleOAuth(token);
      
      // Return response
      res.status(200).json({
        success: true,
        message: 'Google OAuth successful',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
  
  public facebookOAuth = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { token } = req.body;
      
      if (!token) {
        return next(new ApiError('Facebook token is required', 400));
      }
      
      // Process Facebook OAuth using auth service
      const result = await authService.facebookOAuth(token);
      
      // Return response
      res.status(200).json({
        success: true,
        message: 'Facebook OAuth successful',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
  
  public appleOAuth = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { token } = req.body;
      
      if (!token) {
        return next(new ApiError('Apple token is required', 400));
      }
      
      // Process Apple OAuth using auth service
      const result = await authService.appleOAuth(token);
      
      // Return response
      res.status(200).json({
        success: true,
        message: 'Apple OAuth successful',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
  
  public oauthCallback = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { provider } = req.params;
      const { code } = req.query;
      
      if (!provider) {
        return next(new ApiError('Provider is required', 400));
      }
      
      if (!code) {
        return next(new ApiError('Authorization code is required', 400));
      }
      
      // Process OAuth callback using auth service
      const result = await authService.oauthCallback(provider, code.toString());
      
      // Return response
      res.status(200).json({
        success: true,
        message: `${provider} OAuth callback successful`,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
  
  public impersonateUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const adminId = req.user?.id;
      const { userId } = req.params;
      
      if (!adminId) {
        return next(new ApiError('Unauthorized', 401));
      }
      
      if (!userId) {
        return next(new ApiError('User ID is required', 400));
      }
      
      // Impersonate user using auth service
      const result = await authService.impersonateUser(adminId, userId);
      
      // Return response
      res.status(200).json({
        success: true,
        message: 'User impersonation successful',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
  
  public stopImpersonation = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;
      const impersonationData = req.session?.impersonation;
      
      if (!userId || !impersonationData) {
        return next(new ApiError('Not currently impersonating', 400));
      }
      
      // Stop impersonation using auth service
      const result = await authService.stopImpersonation(userId, impersonationData);
      
      // Return response
      res.status(200).json({
        success: true,
        message: 'Impersonation stopped successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
  
  // This method was duplicated and has been removed to fix the error
  
  // Register a new user
  public register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validate request body
      const validatedData = registerSchema.parse(req.body);

      // Register user using auth service
      const { user, token, refreshToken } = await authService.registerUser(validatedData);

      // Return response
      res.status(201).json({
        success: true,
        message: 'User registered successfully. Please verify your email.',
        data: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          token,
          refreshToken,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  // Login user
  public login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validate request body
      const validatedData = loginSchema.parse(req.body);

      // Login user using auth service
      const { user, token, refreshToken } = await authService.loginUser(validatedData.email, validatedData.password);

      // Return response
      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          status: user.status,
          emailVerified: user.emailVerified,
          phoneVerified: user.phoneVerified,
          kycStatus: user.kycStatus,
          token,
          refreshToken,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  // Refresh token
  public refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return next(new ApiError('Refresh token is required', 400));
      }

      // Refresh token using auth service
      const { user, token, newRefreshToken } = await authService.refreshUserToken(refreshToken);

      // Return response
      res.status(200).json({
        success: true,
        message: 'Token refreshed successfully',
        data: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          token,
          refreshToken: newRefreshToken,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  // Verify email
  public verifyEmail = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { token } = req.body;

      if (!token) {
        return next(new ApiError('Verification token is required', 400));
      }

      // Verify email using auth service
      await authService.verifyEmail(token);

      // Return response
      res.status(200).json({
        success: true,
        message: 'Email verified successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  // Request password reset
  public forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validate request body
      const validatedData = passwordResetRequestSchema.parse(req.body);

      // Request password reset using auth service
      await authService.requestPasswordReset(validatedData.email);

      // Return response
      res.status(200).json({
        success: true,
        message: 'Password reset link sent to your email',
      });
    } catch (error) {
      next(error);
    }
  };

  // Reset password
  public resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Validate request body
      const validatedData = passwordResetSchema.parse(req.body);

      // Reset password using auth service
      await authService.resetPassword(validatedData.token, validatedData.password);

      // Return response
      res.status(200).json({
        success: true,
        message: 'Password reset successful',
      });
    } catch (error) {
      next(error);
    }
  };

  // Change password
  public changePassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        return next(new ApiError('Unauthorized', 401));
      }

      // Change password using auth service
      await authService.changePassword(userId, currentPassword, newPassword);

      // Return response
      res.status(200).json({
        success: true,
        message: 'Password changed successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  // Logout user
  public logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return next(new ApiError('Unauthorized', 401));
      }

      // Logout user using auth service
      await authService.logoutUser(userId);

      // Return response
      res.status(200).json({
        success: true,
        message: 'Logged out successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  // Get current user
  public getCurrentUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.id;

      if (!userId) {
        return next(new ApiError('Unauthorized', 401));
      }

      // Get user using auth service
      const user = await authService.getCurrentUser(userId);

      // Return response
      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  };
}
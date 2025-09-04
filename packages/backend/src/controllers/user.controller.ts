import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';
import { validateData, userSchemas } from '../utils/validation';
import { cacheService } from '../utils/cache';
import { cacheUtils } from '../utils/cache';

/**
 * User Controller
 * 
 * Handles all user-related HTTP requests including:
 * - User profile management
 * - User authentication and authorization
 * - User settings and preferences
 */
export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  /**
   * Get user profile by ID
   */
  public getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const user = await this.userService.getUserById(id, userId);

      if (!user) {
        throw new ApiError('User not found', 404);
      }

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user by email
   */
  public getUserByEmail = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const user = await this.userService.getUserByEmail(email, userId);

      if (!user) {
        throw new ApiError('User not found', 404);
      }

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update user profile
   */
  public updateUserProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(userSchemas.updateProfile, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const updateData = validation.data;
      const user = await this.userService.updateUserProfile(userId, updateData);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.USER);

      logger.info('User profile updated successfully', { userId });
      
      res.status(200).json({
        success: true,
        message: 'User profile updated successfully',
        data: user,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update tenant profile
   */
  public updateTenantProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(userSchemas.updateTenantProfile, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const updateData = validation.data;
      const profile = await this.userService.updateTenantProfile(userId, updateData);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.USER);

      logger.info('Tenant profile updated successfully', { userId });
      
      res.status(200).json({
        success: true,
        message: 'Tenant profile updated successfully',
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update landlord profile
   */
  public updateLandlordProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(userSchemas.updateLandlordProfile, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const updateData = validation.data;
      const profile = await this.userService.updateLandlordProfile(userId, updateData);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.USER);

      logger.info('Landlord profile updated successfully', { userId });
      
      res.status(200).json({
        success: true,
        message: 'Landlord profile updated successfully',
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Upload profile image
   */
  public uploadProfileImage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      if (!req.file) {
        throw new ApiError('Profile image is required', 400);
      }

      const imageUrl = await this.userService.uploadProfileImage(userId, req.file);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.USER);

      logger.info('Profile image uploaded successfully', { userId, imageUrl });
      
      res.status(200).json({
        success: true,
        message: 'Profile image uploaded successfully',
        data: { imageUrl },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Change password
   */
  public changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(userSchemas.changePassword, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const { currentPassword, newPassword } = validation.data;
      await this.userService.changePassword(userId, currentPassword, newPassword);

      logger.info('Password changed successfully', { userId });
      
      res.status(200).json({
        success: true,
        message: 'Password changed successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update user status (admin only)
   */
  public updateUserStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { status, reason } = req.body;
      
      if (!status) {
        throw new ApiError('Status is required', 400);
      }

      const user = await this.userService.updateUserStatus(id, status, reason, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.USER);

      logger.info('User status updated', { targetUserId: id, status, updatedBy: userId });
      
      res.status(200).json({
        success: true,
        message: 'User status updated successfully',
        data: user,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update user KYC status (admin only)
   */
  public updateUserKycStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { kycStatus, notes } = req.body;
      
      if (!kycStatus) {
        throw new ApiError('KYC status is required', 400);
      }

      const user = await this.userService.updateUserKycStatus(id, kycStatus, notes, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.USER);

      logger.info('User KYC status updated', { targetUserId: id, kycStatus, updatedBy: userId });
      
      res.status(200).json({
        success: true,
        message: 'User KYC status updated successfully',
        data: user,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all users (admin only)
   */
  public getAllUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, role, status, kycStatus, search, startDate, endDate } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        role: role as string,
        status: status as string,
        kycStatus: kycStatus as string,
        search: search as string,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
      };

      const users = await this.userService.getAllUsers(filters, userId);

      res.status(200).json({
        success: true,
        data: users,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: users.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete user (admin only)
   */
  public deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      await this.userService.deleteUser(id, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.USER);

      logger.info('User deleted', { targetUserId: id, deletedBy: userId });
      
      res.status(200).json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user statistics
   */
  public getUserStatistics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { startDate, endDate, groupBy = 'month' } = req.query;
      
      const filters = {
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        groupBy: groupBy as string,
      };

      const stats = await this.userService.getUserStatistics(filters, userId);

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Verify email
   */
  public verifyEmail = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { token } = req.params;
      
      if (!token) {
        throw new ApiError('Verification token is required', 400);
      }

      const result = await this.userService.verifyEmail(token);

      logger.info('Email verified successfully', { userId: result.userId });
      
      res.status(200).json({
        success: true,
        message: 'Email verified successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Verify phone
   */
  public verifyPhone = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { token } = req.params;
      
      if (!token) {
        throw new ApiError('Verification token is required', 400);
      }

      const result = await this.userService.verifyPhone(token);

      logger.info('Phone verified successfully', { userId: result.userId });
      
      res.status(200).json({
        success: true,
        message: 'Phone verified successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Send email verification
   */
  public sendEmailVerification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const result = await this.userService.sendEmailVerification(userId);

      logger.info('Email verification sent', { userId });
      
      res.status(200).json({
        success: true,
        message: 'Email verification sent successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Send phone verification
   */
  public sendPhoneVerification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const result = await this.userService.sendPhoneVerification(userId);

      logger.info('Phone verification sent', { userId });
      
      res.status(200).json({
        success: true,
        message: 'Phone verification sent successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user preferences
   */
  public getUserPreferences = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const preferences = await this.userService.getUserPreferences(userId);

      res.status(200).json({
        success: true,
        data: preferences,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update user preferences
   */
  public updateUserPreferences = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(userSchemas.updatePreferences, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const preferences = validation.data;
      const result = await this.userService.updateUserPreferences(userId, preferences);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.USER);

      logger.info('User preferences updated', { userId });
      
      res.status(200).json({
        success: true,
        message: 'User preferences updated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user activity
   */
  public getUserActivity = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, type, startDate, endDate } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        type: type as string,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
      };

      const activity = await this.userService.getUserActivity(userId, filters);

      res.status(200).json({
        success: true,
        data: activity,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: activity.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user dashboard data
   */
  public getUserDashboard = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const dashboard = await this.userService.getUserDashboard(userId);

      res.status(200).json({
        success: true,
        data: dashboard,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user roles
   */
  public getUserRoles = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const roles = await this.userService.getUserRoles();

      res.status(200).json({
        success: true,
        data: roles,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user statuses
   */
  public getUserStatuses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const statuses = await this.userService.getUserStatuses();

      res.status(200).json({
        success: true,
        data: statuses,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get KYC statuses
   */
  public getKycStatuses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const statuses = await this.userService.getKycStatuses();

      res.status(200).json({
        success: true,
        data: statuses,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new UserController();
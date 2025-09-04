import { Request, Response, NextFunction } from 'express';
import { ReviewService } from '../services/review.service';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';
import { validateData, reviewSchemas } from '../utils/validation';
import { cacheService } from '../utils/cache';
import { cacheUtils } from '../utils/cache';

/**
 * Review Controller
 * 
 * Handles all review-related HTTP requests including:
 * - Create, read, update, delete reviews
 * - Review moderation and verification
 * - Review statistics and analytics
 */
export class ReviewController {
  private reviewService: ReviewService;

  constructor() {
    this.reviewService = new ReviewService();
  }

  /**
   * Create a new review
   */
  public createReview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(reviewSchemas.create, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const reviewData = validation.data;
      const review = await this.reviewService.createReview(reviewData, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.REVIEW);
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.PROPERTY);

      logger.info('Review created successfully', { reviewId: review.id, userId, propertyId: reviewData.propertyId });
      
      res.status(201).json({
        success: true,
        message: 'Review created successfully',
        data: review,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get review by ID
   */
  public getReviewById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const review = await this.reviewService.getReviewById(id, userId);

      if (!review) {
        throw new ApiError('Review not found', 404);
      }

      res.status(200).json({
        success: true,
        data: review,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get property reviews
   */
  public getPropertyReviews = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { propertyId } = req.params;
      const { page = 1, limit = 20, rating, verified, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        rating: rating ? parseInt(rating as string) : undefined,
        verified: verified === 'true' ? true : verified === 'false' ? false : undefined,
        sortBy: sortBy as string,
        sortOrder: sortOrder as 'asc' | 'desc',
      };

      const reviews = await this.reviewService.getPropertyReviews(propertyId, filters);

      res.status(200).json({
        success: true,
        data: reviews,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: reviews.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update review
   */
  public updateReview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(reviewSchemas.update, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const updateData = validation.data;
      const review = await this.reviewService.updateReview(id, updateData, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.REVIEW);
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.PROPERTY);

      logger.info('Review updated successfully', { reviewId: id, userId });
      
      res.status(200).json({
        success: true,
        message: 'Review updated successfully',
        data: review,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete review
   */
  public deleteReview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      await this.reviewService.deleteReview(id, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.REVIEW);
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.PROPERTY);

      logger.info('Review deleted successfully', { reviewId: id, userId });
      
      res.status(200).json({
        success: true,
        message: 'Review deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user reviews
   */
  public getUserReviews = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, rating, verified, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        rating: rating ? parseInt(rating as string) : undefined,
        verified: verified === 'true' ? true : verified === 'false' ? false : undefined,
        sortBy: sortBy as string,
        sortOrder: sortOrder as 'asc' | 'desc',
      };

      const reviews = await this.reviewService.getUserReviews(userId, filters);

      res.status(200).json({
        success: true,
        data: reviews,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: reviews.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all reviews (admin only)
   */
  public getAllReviews = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, rating, verified, status, propertyId, userId: targetUserId, startDate, endDate } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        rating: rating ? parseInt(rating as string) : undefined,
        verified: verified === 'true' ? true : verified === 'false' ? false : undefined,
        status: status as string,
        propertyId: propertyId as string,
        userId: targetUserId as string,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
      };

      const reviews = await this.reviewService.getAllReviews(filters, userId);

      res.status(200).json({
        success: true,
        data: reviews,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: reviews.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Verify review (admin only)
   */
  public verifyReview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { verified, notes } = req.body;
      
      if (verified === undefined) {
        throw new ApiError('Verification status is required', 400);
      }

      const review = await this.reviewService.verifyReview(id, verified, notes, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.REVIEW);
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.PROPERTY);

      logger.info('Review verification status updated', { reviewId: id, verified, updatedBy: userId });
      
      res.status(200).json({
        success: true,
        message: 'Review verification status updated successfully',
        data: review,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Report review
   */
  public reportReview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { reason, description } = req.body;
      
      if (!reason) {
        throw new ApiError('Report reason is required', 400);
      }

      const report = await this.reviewService.reportReview(id, {
        reason,
        description,
        reportedBy: userId,
      });

      logger.info('Review reported', { reviewId: id, reason, reportedBy: userId });
      
      res.status(200).json({
        success: true,
        message: 'Review reported successfully',
        data: report,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get review statistics
   */
  public getReviewStatistics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { propertyId, startDate, endDate, groupBy = 'month' } = req.query;
      
      const filters = {
        propertyId: propertyId as string,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        groupBy: groupBy as string,
      };

      const stats = await this.reviewService.getReviewStatistics(filters, userId);

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get review analytics
   */
  public getReviewAnalytics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { propertyId, startDate, endDate, includeTrends = 'true' } = req.query;
      
      const filters = {
        propertyId: propertyId as string,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        includeTrends: includeTrends === 'true',
      };

      const analytics = await this.reviewService.getReviewAnalytics(filters, userId);

      res.status(200).json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get review summary
   */
  public getReviewSummary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { propertyId } = req.params;

      const summary = await this.reviewService.getReviewSummary(propertyId);

      res.status(200).json({
        success: true,
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get review trends
   */
  public getReviewTrends = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { propertyId, period = '30d', metric = 'rating' } = req.query;
      
      const filters = {
        propertyId: propertyId as string,
        period: period as string,
        metric: metric as string,
      };

      const trends = await this.reviewService.getReviewTrends(filters, userId);

      res.status(200).json({
        success: true,
        data: trends,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get review insights
   */
  public getReviewInsights = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { propertyId, startDate, endDate } = req.query;
      
      const filters = {
        propertyId: propertyId as string,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
      };

      const insights = await this.reviewService.getReviewInsights(filters, userId);

      res.status(200).json({
        success: true,
        data: insights,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get review moderation queue (admin only)
   */
  public getReviewModerationQueue = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, status, priority, assignedTo } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        status: status as string,
        priority: priority as string,
        assignedTo: assignedTo as string,
      };

      const queue = await this.reviewService.getReviewModerationQueue(filters, userId);

      res.status(200).json({
        success: true,
        data: queue,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: queue.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Assign review for moderation (admin only)
   */
  public assignReviewForModeration = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { assignedTo, priority, notes } = req.body;
      
      if (!assignedTo) {
        throw new ApiError('Assignee is required', 400);
      }

      const review = await this.reviewService.assignReviewForModeration(id, {
        assignedTo,
        priority,
        notes,
        assignedBy: userId,
      });

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.REVIEW);

      logger.info('Review assigned for moderation', { reviewId: id, assignedTo, assignedBy: userId });
      
      res.status(200).json({
        success: true,
        message: 'Review assigned for moderation successfully',
        data: review,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get review categories
   */
  public getReviewCategories = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const categories = await this.reviewService.getReviewCategories();

      res.status(200).json({
        success: true,
        data: categories,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get review statuses
   */
  public getReviewStatuses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const statuses = await this.reviewService.getReviewStatuses();

      res.status(200).json({
        success: true,
        data: statuses,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new ReviewController();
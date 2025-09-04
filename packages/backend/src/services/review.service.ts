import { PrismaClient, Review, Prisma } from '@prisma/client';
import { db } from './database.service';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';

/**
 * Review Service
 * 
 * This service handles review-related operations including review creation,
 * retrieval, updates, and deletion.
 */
export class ReviewService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = db.getClient();
  }

  /**
   * Create a new review
   * @param reviewData Review data
   * @param userId User ID
   */
  public async createReview(reviewData: any, userId: string): Promise<Review> {
    try {
      // Check if user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new ApiError('User not found', 404);
      }

      // Check if property exists
      const property = await this.prisma.property.findUnique({
        where: { id: reviewData.propertyId },
      });

      if (!property) {
        throw new ApiError('Property not found', 404);
      }

      // Check if user has already reviewed this property
      const existingReview = await this.prisma.review.findFirst({
        where: {
          propertyId: reviewData.propertyId,
          userId: userId,
        },
      });

      if (existingReview) {
        throw new ApiError('You have already reviewed this property', 400);
      }

      // Create review
      const review = await this.prisma.review.create({
        data: {
          propertyId: reviewData.propertyId,
          userId: userId,
          rating: reviewData.rating,
          comment: reviewData.comment,
          isVerified: false,
          isPublished: true,
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              profileImageUrl: true,
            },
          },
          property: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      });

      // Update property average rating
      await this.updatePropertyRating(reviewData.propertyId);

      return review;
    } catch (error) {
      logger.error('Error creating review:', error);
      throw error;
    }
  }

  /**
   * Get reviews for a property
   * @param propertyId Property ID
   * @param page Page number
   * @param limit Items per page
   */
  public async getPropertyReviews(
    propertyId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{
    reviews: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    averageRating: number;
  }> {
    try {
      // Check if property exists
      const property = await this.prisma.property.findUnique({
        where: { id: propertyId },
      });

      if (!property) {
        throw new ApiError('Property not found', 404);
      }

      const skip = (page - 1) * limit;

      // Get reviews with pagination
      const [reviews, total] = await Promise.all([
        this.prisma.review.findMany({
          where: {
            propertyId: propertyId,
            isPublished: true,
          },
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                profileImageUrl: true,
              },
            },
          },
        }),
        this.prisma.review.count({
          where: {
            propertyId: propertyId,
            isPublished: true,
          },
        }),
      ]);

      // Calculate average rating
      const ratingAggregate = await this.prisma.review.aggregate({
        where: {
          propertyId: propertyId,
          isPublished: true,
        },
        _avg: {
          rating: true,
        },
      });

      const averageRating = ratingAggregate._avg.rating || 0;

      return {
        reviews,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal place
      };
    } catch (error) {
      logger.error('Error getting property reviews:', error);
      throw error;
    }
  }

  /**
   * Get review by ID
   * @param reviewId Review ID
   */
  public async getReviewById(reviewId: string): Promise<Review> {
    try {
      const review = await this.prisma.review.findUnique({
        where: { id: reviewId },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              profileImageUrl: true,
            },
          },
          property: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      });

      if (!review) {
        throw new ApiError('Review not found', 404);
      }

      return review;
    } catch (error) {
      logger.error('Error getting review by ID:', error);
      throw error;
    }
  }

  /**
   * Update review
   * @param reviewId Review ID
   * @param reviewData Review data to update
   * @param userId User ID (for authorization)
   */
  public async updateReview(
    reviewId: string,
    reviewData: any,
    userId: string
  ): Promise<Review> {
    try {
      // Check if review exists
      const review = await this.prisma.review.findUnique({
        where: { id: reviewId },
      });

      if (!review) {
        throw new ApiError('Review not found', 404);
      }

      // Check if user is authorized to update this review
      if (review.userId !== userId) {
        throw new ApiError('You are not authorized to update this review', 403);
      }

      // Update review
      const updatedReview = await this.prisma.review.update({
        where: { id: reviewId },
        data: {
          rating: reviewData.rating,
          comment: reviewData.comment,
          isPublished: reviewData.isPublished,
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              profileImageUrl: true,
            },
          },
          property: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      });

      // Update property average rating
      await this.updatePropertyRating(review.propertyId);

      return updatedReview;
    } catch (error) {
      logger.error('Error updating review:', error);
      throw error;
    }
  }

  /**
   * Delete review
   * @param reviewId Review ID
   * @param userId User ID (for authorization)
   */
  public async deleteReview(reviewId: string, userId: string): Promise<void> {
    try {
      // Check if review exists
      const review = await this.prisma.review.findUnique({
        where: { id: reviewId },
      });

      if (!review) {
        throw new ApiError('Review not found', 404);
      }

      // Check if user is authorized to delete this review
      if (review.userId !== userId) {
        throw new ApiError('You are not authorized to delete this review', 403);
      }

      // Delete review
      await this.prisma.review.delete({
        where: { id: reviewId },
      });

      // Update property average rating
      await this.updatePropertyRating(review.propertyId);
    } catch (error) {
      logger.error('Error deleting review:', error);
      throw error;
    }
  }

  /**
   * Get user reviews
   * @param userId User ID
   * @param page Page number
   * @param limit Items per page
   */
  public async getUserReviews(
    userId: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{
    reviews: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const skip = (page - 1) * limit;

      const [reviews, total] = await Promise.all([
        this.prisma.review.findMany({
          where: { userId: userId },
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            property: {
              select: {
                id: true,
                title: true,
                images: {
                  where: { isPrimary: true },
                  take: 1,
                },
              },
            },
          },
        }),
        this.prisma.review.count({
          where: { userId: userId },
        }),
      ]);

      return {
        reviews,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Error getting user reviews:', error);
      throw error;
    }
  }

  /**
   * Update property average rating
   * @param propertyId Property ID
   */
  private async updatePropertyRating(propertyId: string): Promise<void> {
    try {
      const ratingAggregate = await this.prisma.review.aggregate({
        where: {
          propertyId: propertyId,
          isPublished: true,
        },
        _avg: {
          rating: true,
        },
        _count: {
          rating: true,
        },
      });

      const averageRating = ratingAggregate._avg.rating || 0;
      const reviewCount = ratingAggregate._count.rating || 0;

      // Update property with new rating data
      await this.prisma.property.update({
        where: { id: propertyId },
        data: {
          averageRating: Math.round(averageRating * 10) / 10,
          reviewCount: reviewCount,
        },
      });
    } catch (error) {
      logger.error('Error updating property rating:', error);
      // Don't throw error here as it's not critical
    }
  }

  /**
   * Verify review (admin only)
   * @param reviewId Review ID
   * @param isVerified Verification status
   */
  public async verifyReview(reviewId: string, isVerified: boolean): Promise<Review> {
    try {
      // Check if review exists
      const review = await this.prisma.review.findUnique({
        where: { id: reviewId },
      });

      if (!review) {
        throw new ApiError('Review not found', 404);
      }

      // Update review verification status
      const updatedReview = await this.prisma.review.update({
        where: { id: reviewId },
        data: { isVerified: isVerified },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              profileImageUrl: true,
            },
          },
          property: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      });

      return updatedReview;
    } catch (error) {
      logger.error('Error verifying review:', error);
      throw error;
    }
  }

  /**
   * Get all reviews (admin only)
   * @param page Page number
   * @param limit Items per page
   * @param filters Filters to apply
   */
  public async getAllReviews(
    page: number = 1,
    limit: number = 10,
    filters: any = {}
  ): Promise<{
    reviews: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause from filters
      const where: Prisma.ReviewWhereInput = {};

      if (filters.propertyId) {
        where.propertyId = filters.propertyId;
      }

      if (filters.userId) {
        where.userId = filters.userId;
      }

      if (filters.rating) {
        where.rating = parseInt(filters.rating);
      }

      if (filters.isVerified !== undefined) {
        where.isVerified = filters.isVerified === 'true';
      }

      if (filters.isPublished !== undefined) {
        where.isPublished = filters.isPublished === 'true';
      }

      const [reviews, total] = await Promise.all([
        this.prisma.review.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
            property: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        }),
        this.prisma.review.count({ where }),
      ]);

      return {
        reviews,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Error getting all reviews:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const reviewService = new ReviewService();
import { PrismaClient, User, UserRole, UserStatus, Prisma } from '@prisma/client';
import { db } from './database.service';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';
import bcrypt from 'bcryptjs';
import { sendEmail } from '../utils/email';

/**
 * User Service
 * 
 * This service handles user-related operations including user creation,
 * retrieval, updates, and profile management.
 */
export class UserService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = db.getClient();
  }

  /**
   * Get user by ID
   * @param userId User ID
   */
  public async getUserById(userId: string): Promise<User> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: {
          tenantProfile: true,
          landlordProfile: true,
          profileImage: true,
        },
      });

      if (!user) {
        throw new ApiError('User not found', 404);
      }

      return user;
    } catch (error) {
      logger.error('Error getting user by ID:', error);
      throw error;
    }
  }

  /**
   * Get user by email
   * @param email User email
   */
  public async getUserByEmail(email: string): Promise<User | null> {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email: email.toLowerCase() },
        include: {
          tenantProfile: true,
          landlordProfile: true,
          profileImage: true,
        },
      });

      return user;
    } catch (error) {
      logger.error('Error getting user by email:', error);
      throw error;
    }
  }

  /**
   * Update user profile
   * @param userId User ID
   * @param profileData Profile data to update
   */
  public async updateUserProfile(userId: string, profileData: any): Promise<User> {
    try {
      // Check if user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new ApiError('User not found', 404);
      }

      // Update user profile
      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: {
          firstName: profileData.firstName,
          lastName: profileData.lastName,
          phone: profileData.phone,
          dateOfBirth: profileData.dateOfBirth ? new Date(profileData.dateOfBirth) : undefined,
          gender: profileData.gender,
          address: profileData.address,
          city: profileData.city,
          state: profileData.state,
          country: profileData.country,
          zipCode: profileData.zipCode,
        },
        include: {
          tenantProfile: true,
          landlordProfile: true,
          profileImage: true,
        },
      });

      return updatedUser;
    } catch (error) {
      logger.error('Error updating user profile:', error);
      throw error;
    }
  }

  /**
   * Update tenant profile
   * @param userId User ID
   * @param tenantData Tenant profile data
   */
  public async updateTenantProfile(userId: string, tenantData: any): Promise<any> {
    try {
      // Check if user exists and is a tenant
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { tenantProfile: true },
      });

      if (!user) {
        throw new ApiError('User not found', 404);
      }

      if (user.role !== 'TENANT') {
        throw new ApiError('User is not a tenant', 400);
      }

      // Update or create tenant profile
      const updatedProfile = await this.prisma.tenantProfile.upsert({
        where: { userId: userId },
        update: {
          occupation: tenantData.occupation,
          employer: tenantData.employer,
          monthlyIncome: tenantData.monthlyIncome,
          creditScore: tenantData.creditScore,
          rentalHistory: tenantData.rentalHistory,
          references: tenantData.references,
          emergencyContact: tenantData.emergencyContact,
          pets: tenantData.pets,
          smoking: tenantData.smoking,
          vehicleInfo: tenantData.vehicleInfo,
        },
        create: {
          userId: userId,
          occupation: tenantData.occupation,
          employer: tenantData.employer,
          monthlyIncome: tenantData.monthlyIncome,
          creditScore: tenantData.creditScore,
          rentalHistory: tenantData.rentalHistory,
          references: tenantData.references,
          emergencyContact: tenantData.emergencyContact,
          pets: tenantData.pets,
          smoking: tenantData.smoking,
          vehicleInfo: tenantData.vehicleInfo,
        },
      });

      return updatedProfile;
    } catch (error) {
      logger.error('Error updating tenant profile:', error);
      throw error;
    }
  }

  /**
   * Update landlord profile
   * @param userId User ID
   * @param landlordData Landlord profile data
   */
  public async updateLandlordProfile(userId: string, landlordData: any): Promise<any> {
    try {
      // Check if user exists and is a landlord
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { landlordProfile: true },
      });

      if (!user) {
        throw new ApiError('User not found', 404);
      }

      if (user.role !== 'LANDLORD') {
        throw new ApiError('User is not a landlord', 400);
      }

      // Update or create landlord profile
      const updatedProfile = await this.prisma.landlordProfile.upsert({
        where: { userId: userId },
        update: {
          companyName: landlordData.companyName,
          licenseNumber: landlordData.licenseNumber,
          experience: landlordData.experience,
          portfolio: landlordData.portfolio,
          insurance: landlordData.insurance,
          bankAccount: landlordData.bankAccount,
          taxId: landlordData.taxId,
          emergencyContact: landlordData.emergencyContact,
        },
        create: {
          userId: userId,
          companyName: landlordData.companyName,
          licenseNumber: landlordData.licenseNumber,
          experience: landlordData.experience,
          portfolio: landlordData.portfolio,
          insurance: landlordData.insurance,
          bankAccount: landlordData.bankAccount,
          taxId: landlordData.taxId,
          emergencyContact: landlordData.emergencyContact,
        },
      });

      return updatedProfile;
    } catch (error) {
      logger.error('Error updating landlord profile:', error);
      throw error;
    }
  }

  /**
   * Upload profile image
   * @param userId User ID
   * @param imageUrl Image URL
   */
  public async uploadProfileImage(userId: string, imageUrl: string): Promise<any> {
    try {
      // Check if user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { profileImage: true },
      });

      if (!user) {
        throw new ApiError('User not found', 404);
      }

      // Update or create profile image
      const profileImage = await this.prisma.profileImage.upsert({
        where: { userId: userId },
        update: {
          url: imageUrl,
          updatedAt: new Date(),
        },
        create: {
          userId: userId,
          url: imageUrl,
        },
      });

      return profileImage;
    } catch (error) {
      logger.error('Error uploading profile image:', error);
      throw error;
    }
  }

  /**
   * Change user password
   * @param userId User ID
   * @param currentPassword Current password
   * @param newPassword New password
   */
  public async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    try {
      // Check if user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new ApiError('User not found', 404);
      }

      // Verify current password
      const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isPasswordValid) {
        throw new ApiError('Current password is incorrect', 400);
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 12);

      // Update password
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          passwordHash: hashedPassword,
          updatedAt: new Date(),
        },
      });
    } catch (error) {
      logger.error('Error changing password:', error);
      throw error;
    }
  }

  /**
   * Update user status
   * @param userId User ID
   * @param status New status
   * @param adminUserId Admin user ID (for authorization)
   */
  public async updateUserStatus(
    userId: string,
    status: UserStatus,
    adminUserId: string
  ): Promise<User> {
    try {
      // Check if admin user exists and is admin
      const adminUser = await this.prisma.user.findUnique({
        where: { id: adminUserId },
      });

      if (!adminUser || adminUser.role !== 'ADMIN') {
        throw new ApiError('Only admins can update user status', 403);
      }

      // Check if target user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new ApiError('User not found', 404);
      }

      // Update user status
      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: {
          status: status,
          updatedAt: new Date(),
        },
      });

      return updatedUser;
    } catch (error) {
      logger.error('Error updating user status:', error);
      throw error;
    }
  }

  /**
   * Update user KYC status
   * @param userId User ID
   * @param kycStatus New KYC status
   * @param adminUserId Admin user ID (for authorization)
   */
  public async updateUserKycStatus(
    userId: string,
    kycStatus: string,
    adminUserId: string
  ): Promise<User> {
    try {
      // Check if admin user exists and is admin
      const adminUser = await this.prisma.user.findUnique({
        where: { id: adminUserId },
      });

      if (!adminUser || adminUser.role !== 'ADMIN') {
        throw new ApiError('Only admins can update user KYC status', 403);
      }

      // Check if target user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new ApiError('User not found', 404);
      }

      // Update user KYC status
      const updatedUser = await this.prisma.user.update({
        where: { id: userId },
        data: {
          kycStatus: kycStatus as any,
          updatedAt: new Date(),
        },
      });

      return updatedUser;
    } catch (error) {
      logger.error('Error updating user KYC status:', error);
      throw error;
    }
  }

  /**
   * Get all users (admin only)
   * @param page Page number
   * @param limit Items per page
   * @param filters Filters to apply
   */
  public async getAllUsers(
    page: number = 1,
    limit: number = 10,
    filters: any = {}
  ): Promise<{
    users: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const skip = (page - 1) * limit;

      // Build where clause from filters
      const where: Prisma.UserWhereInput = {};

      if (filters.role) {
        where.role = filters.role as UserRole;
      }

      if (filters.status) {
        where.status = filters.status as UserStatus;
      }

      if (filters.kycStatus) {
        where.kycStatus = filters.kycStatus;
      }

      if (filters.emailVerified !== undefined) {
        where.emailVerified = filters.emailVerified === 'true';
      }

      if (filters.phoneVerified !== undefined) {
        where.phoneVerified = filters.phoneVerified === 'true';
      }

      if (filters.search) {
        where.OR = [
          { firstName: { contains: filters.search, mode: 'insensitive' } },
          { lastName: { contains: filters.search, mode: 'insensitive' } },
          { email: { contains: filters.search, mode: 'insensitive' } },
        ];
      }

      const [users, total] = await Promise.all([
        this.prisma.user.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            role: true,
            status: true,
            emailVerified: true,
            phoneVerified: true,
            kycStatus: true,
            createdAt: true,
            updatedAt: true,
            _count: {
              select: {
                properties: true,
                bookings: true,
              },
            },
          },
        }),
        this.prisma.user.count({ where }),
      ]);

      return {
        users,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Error getting all users:', error);
      throw error;
    }
  }

  /**
   * Delete user (admin only)
   * @param userId User ID to delete
   * @param adminUserId Admin user ID (for authorization)
   */
  public async deleteUser(userId: string, adminUserId: string): Promise<void> {
    try {
      // Check if admin user exists and is admin
      const adminUser = await this.prisma.user.findUnique({
        where: { id: adminUserId },
      });

      if (!adminUser || adminUser.role !== 'ADMIN') {
        throw new ApiError('Only admins can delete users', 403);
      }

      // Check if target user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new ApiError('User not found', 404);
      }

      // Prevent admin from deleting themselves
      if (userId === adminUserId) {
        throw new ApiError('Cannot delete your own account', 400);
      }

      // Delete user (this will cascade to related records)
      await this.prisma.user.delete({
        where: { id: userId },
      });
    } catch (error) {
      logger.error('Error deleting user:', error);
      throw error;
    }
  }

  /**
   * Get user statistics
   * @param userId User ID
   */
  public async getUserStatistics(userId: string): Promise<any> {
    try {
      // Check if user exists
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user) {
        throw new ApiError('User not found', 404);
      }

      // Get user statistics based on role
      if (user.role === 'LANDLORD') {
        const [properties, totalBookings, activeBookings, totalRevenue] = await Promise.all([
          this.prisma.property.count({
            where: { landlordId: userId },
          }),
          this.prisma.booking.count({
            where: {
              property: { landlordId: userId },
            },
          }),
          this.prisma.booking.count({
            where: {
              property: { landlordId: userId },
              status: { in: ['ACTIVE', 'CONFIRMED'] },
            },
          }),
          this.prisma.payment.aggregate({
            where: {
              booking: {
                property: { landlordId: userId },
              },
              status: 'COMPLETED',
            },
            _sum: {
              amount: true,
            },
          }),
        ]);

        return {
          properties,
          totalBookings,
          activeBookings,
          totalRevenue: totalRevenue._sum.amount || 0,
        };
      } else if (user.role === 'TENANT') {
        const [totalBookings, activeBookings, totalSpent] = await Promise.all([
          this.prisma.booking.count({
            where: { tenantId: userId },
          }),
          this.prisma.booking.count({
            where: {
              tenantId: userId,
              status: { in: ['ACTIVE', 'CONFIRMED'] },
            },
          }),
          this.prisma.payment.aggregate({
            where: {
              booking: { tenantId: userId },
              status: 'COMPLETED',
            },
            _sum: {
              amount: true,
            },
          }),
        ]);

        return {
          totalBookings,
          activeBookings,
          totalSpent: totalSpent._sum.amount || 0,
        };
      }

      return {};
    } catch (error) {
      logger.error('Error getting user statistics:', error);
      throw error;
    }
  }

  /**
   * Verify user email
   * @param token Verification token
   */
  public async verifyEmail(token: string): Promise<User> {
    try {
      // Find user by verification token
      const user = await this.prisma.user.findFirst({
        where: {
          emailVerificationToken: token,
          emailVerificationExpires: { gt: new Date() },
        },
      });

      if (!user) {
        throw new ApiError('Invalid or expired verification token', 400);
      }

      // Update user email verification status
      const updatedUser = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          emailVerified: true,
          emailVerificationToken: null,
          emailVerificationExpires: null,
          status: 'ACTIVE',
          updatedAt: new Date(),
        },
      });

      return updatedUser;
    } catch (error) {
      logger.error('Error verifying email:', error);
      throw error;
    }
  }

  /**
   * Verify user phone
   * @param token Verification token
   */
  public async verifyPhone(token: string): Promise<User> {
    try {
      // Find user by phone verification token
      const user = await this.prisma.user.findFirst({
        where: {
          phoneVerificationToken: token,
          phoneVerificationExpires: { gt: new Date() },
        },
      });

      if (!user) {
        throw new ApiError('Invalid or expired verification token', 400);
      }

      // Update user phone verification status
      const updatedUser = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          phoneVerified: true,
          phoneVerificationToken: null,
          phoneVerificationExpires: null,
          updatedAt: new Date(),
        },
      });

      return updatedUser;
    } catch (error) {
      logger.error('Error verifying phone:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const userService = new UserService();
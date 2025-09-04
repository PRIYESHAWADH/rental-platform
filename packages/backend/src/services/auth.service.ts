import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { User, PrismaClient } from '@prisma/client';
import { db } from './database.service';
import { ApiError } from '../utils/apiError';
import { JWT_CONFIG } from '../config/config';
import { sendEmail } from '../utils/email';

/**
 * Authentication Service
 * 
 * This service handles user authentication, token generation,
 * password management, and email verification.
 */
export class AuthService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = db.getClient();
  }

  /**
   * Generate access token
   * @param userId User ID
   */
  public generateAccessToken(userId: string): string {
    return jwt.sign({ id: userId }, JWT_CONFIG.ACCESS_TOKEN_SECRET, {
      expiresIn: JWT_CONFIG.ACCESS_TOKEN_EXPIRY,
    });
  }

  /**
   * Generate refresh token
   * @param userId User ID
   */
  public generateRefreshToken(userId: string): string {
    return jwt.sign({ id: userId }, JWT_CONFIG.REFRESH_TOKEN_SECRET, {
      expiresIn: JWT_CONFIG.REFRESH_TOKEN_EXPIRY,
    });
  }

  /**
   * Verify access token
   * @param token Access token
   */
  public verifyAccessToken(token: string): any {
    try {
      return jwt.verify(token, JWT_CONFIG.ACCESS_TOKEN_SECRET);
    } catch (error) {
      throw new ApiError(401, 'Invalid or expired token');
    }
  }

  /**
   * Verify refresh token
   * @param token Refresh token
   */
  public verifyRefreshToken(token: string): any {
    try {
      return jwt.verify(token, JWT_CONFIG.REFRESH_TOKEN_SECRET);
    } catch (error) {
      throw new ApiError(401, 'Invalid or expired refresh token');
    }
  }

  /**
   * Register a new user
   * @param userData User registration data
   */
  public async registerUser(userData: any): Promise<User> {
    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: userData.email },
    });

    if (existingUser) {
      throw new ApiError('User already exists with this email', 400);
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(userData.password, salt);

    // Generate verification token
    const verificationToken = uuidv4();

    // Create user with transaction to ensure profile is created
    return await db.transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          email: userData.email,
          passwordHash,
          firstName: userData.firstName,
          lastName: userData.lastName,
          phone: userData.phone,
          role: userData.role,
          status: 'PENDING_VERIFICATION',
          resetToken: verificationToken,
          resetTokenExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        },
      });

      // Create profile based on role
      if (userData.role === 'TENANT') {
        await tx.tenantProfile.create({
          data: {
            userId: user.id,
          },
        });
      } else if (userData.role === 'LANDLORD') {
        await tx.landlordProfile.create({
          data: {
            userId: user.id,
          },
        });
      }

      // Send verification email
      await this.sendVerificationEmail(user.email, verificationToken);

      return user;
    });
  }

  /**
   * Login user
   * @param email User email
   * @param password User password
   */
  public async loginUser(email: string, password: string): Promise<{
    user: any;
    accessToken: string;
    refreshToken: string;
  }> {
    // Find user
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        emailVerified: true,
      },
    });

    if (!user) {
      throw new ApiError('Invalid credentials', 401);
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new ApiError('Invalid credentials', 401);
    }

    // Check if user is active
    if (user.status !== 'ACTIVE' && user.status !== 'PENDING_VERIFICATION') {
      throw new ApiError('Account is not active. Please contact support.', 401);
    }

    // Generate tokens
    const accessToken = this.generateAccessToken(user.id);
    const refreshToken = this.generateRefreshToken(user.id);

    // Update user with refresh token
    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken },
    });

    // Remove password hash from response
    const { passwordHash, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      accessToken,
      refreshToken,
    };
  }

  /**
   * Refresh access token using refresh token
   * @param refreshToken Refresh token
   */
  public async refreshUserToken(refreshToken: string): Promise<{
    user: any;
    accessToken: string;
    refreshToken: string;
  }> {
    // Verify refresh token
    const decoded = this.verifyRefreshToken(refreshToken) as any;

    // Find user
    const user = await this.prisma.user.findUnique({
      where: { id: decoded.id },
    });

    if (!user || user.refreshToken !== refreshToken) {
      throw new ApiError('Invalid refresh token', 401);
    }

    // Generate new tokens
    const newAccessToken = this.generateAccessToken(user.id);
    const newRefreshToken = this.generateRefreshToken(user.id);

    // Update user with new refresh token
    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: newRefreshToken },
    });

    // Remove password hash from response
    const { passwordHash, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  /**
   * Verify email with token
   * @param token Verification token
   */
  public async verifyEmail(token: string): Promise<User> {
    // Find user with token
    const user = await this.prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      throw new ApiError('Invalid or expired verification token', 400);
    }

    // Update user
    return await this.prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        status: 'ACTIVE',
        resetToken: null,
        resetTokenExpiry: null,
      },
    });
  }

  /**
   * Request password reset
   * @param email User email
   */
  public async requestPasswordReset(email: string): Promise<void> {
    // Find user
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Don't reveal that user doesn't exist for security reasons
      return;
    }

    // Generate reset token
    const resetToken = uuidv4();
    const resetTokenExpiry = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour

    // Update user
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpiry,
      },
    });

    // Send reset email
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    await sendEmail({
      to: user.email,
      subject: 'Reset your password',
      text: `You requested a password reset. Please click on the following link to reset your password: ${resetUrl}. This link is valid for 1 hour.`,
      html: `<p>You requested a password reset. Please click on the following link to reset your password: <a href="${resetUrl}">Reset Password</a>. This link is valid for 1 hour.</p>`,
    });
  }

  /**
   * Reset password with token
   * @param token Reset token
   * @param newPassword New password
   */
  public async resetPassword(token: string, newPassword: string): Promise<User> {
    // Find user with token
    const user = await this.prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      throw new ApiError('Invalid or expired reset token', 400);
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    // Update user
    return await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });
  }

  /**
   * Change password
   * @param userId User ID
   * @param currentPassword Current password
   * @param newPassword New password
   */
  public async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<User> {
    // Find user
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new ApiError('User not found', 404);
    }

    // Check current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isPasswordValid) {
      throw new ApiError('Current password is incorrect', 400);
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    // Update user
    return await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });
  }

  /**
   * Logout user
   * @param userId User ID
   */
  public async logoutUser(userId: string): Promise<void> {
    // Clear refresh token
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
  }

  /**
   * Send verification email
   * @param email User email
   * @param token Verification token
   */
  private async sendVerificationEmail(email: string, token: string): Promise<void> {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
    await sendEmail({
      to: email,
      subject: 'Verify your email',
      text: `Please verify your email by clicking on the following link: ${verificationUrl}`,
      html: `<p>Please verify your email by clicking on the following link: <a href="${verificationUrl}">Verify Email</a></p>`,
    });
  }
}

// Export singleton instance
export const authService = new AuthService();
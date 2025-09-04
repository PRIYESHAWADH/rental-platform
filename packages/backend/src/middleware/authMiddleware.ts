import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../index';
import { ApiError } from '../utils/apiError';

// Extend Express Request interface to include user property
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

// Middleware to protect routes that require authentication
export const protect = async (req: Request, res: Response, next: NextFunction) => {
  try {
    let token;

    // Check if token exists in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // If no token found, return error
    if (!token) {
      return next(new ApiError('Not authorized, no token provided', 401));
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as any;

    // Find user by id from decoded token
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        emailVerified: true,
        phoneVerified: true,
        kycStatus: true,
      },
    });

    // If user not found, return error
    if (!user) {
      return next(new ApiError('Not authorized, user not found', 401));
    }

    // Check if user is active
    if (user.status !== 'ACTIVE') {
      return next(new ApiError('Account is not active. Please contact support.', 401));
    }

    // Add user to request object
    req.user = user;
    next();
  } catch (error: any) {
    if (error.name === 'JsonWebTokenError') {
      return next(new ApiError('Invalid token', 401));
    }
    if (error.name === 'TokenExpiredError') {
      return next(new ApiError('Token expired', 401));
    }
    next(error);
  }
};

// Middleware to restrict access based on user roles
export const restrictTo = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new ApiError('Not authorized, please login', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(new ApiError('You do not have permission to perform this action', 403));
    }

    next();
  };
};

// Middleware to verify email is confirmed
export const requireEmailVerified = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new ApiError(401, 'Not authorized, please login'));
  }

  if (!req.user.emailVerified) {
    return next(new ApiError('Email not verified. Please verify your email to access this resource.', 403));
  }

  next();
};

// Middleware to verify KYC is completed for certain operations
export const requireKycVerified = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new ApiError(401, 'Not authorized, please login'));
  }

  if (req.user.kycStatus !== 'VERIFIED') {
    return next(new ApiError('KYC verification required. Please complete your KYC to access this resource.', 403));
  }

  next();
};
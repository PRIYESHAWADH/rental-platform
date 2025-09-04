import { Request, Response, NextFunction } from 'express';
import { upload, handleFileUpload } from '../utils/fileUpload';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';

// Middleware for handling profile image uploads
export const uploadProfileImage = upload.single('profileImage');

// Middleware for handling KYC document uploads
export const uploadKycDocuments = upload.fields([
  { name: 'idProof', maxCount: 1 },
  { name: 'addressProof', maxCount: 1 },
]);

// Middleware for handling property image uploads
export const uploadPropertyImages = upload.fields([
  { name: 'featuredImage', maxCount: 1 },
  { name: 'propertyImages', maxCount: 10 },
]);

// Middleware for handling property document uploads
export const uploadPropertyDocuments = upload.fields([
  { name: 'propertyDocuments', maxCount: 5 },
]);

// Middleware for handling maintenance request image uploads
export const uploadMaintenanceImages = upload.array('maintenanceImages', 5);

// Middleware for processing uploaded files
export const processUploadedFiles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Process single file
    if (req.file) {
      const filePath = await handleFileUpload(req.file);
      req.body[req.file.fieldname] = filePath;
    }

    // Process multiple files
    if (req.files) {
      // If req.files is an array (for array uploads)
      if (Array.isArray(req.files)) {
        const filePaths = await Promise.all(
          req.files.map(async (file) => await handleFileUpload(file))
        );
        req.body[req.files[0]?.fieldname || 'files'] = filePaths;
      } else {
        // If req.files is an object (for fields uploads)
        for (const fieldName in req.files) {
          const files = req.files[fieldName];
          if (files && files.length > 0) {
            if (files.length === 1) {
              // If only one file, store as string
              req.body[fieldName] = await handleFileUpload(files[0]);
            } else {
              // If multiple files, store as array
              const filePaths = await Promise.all(
                files.map(async (file) => await handleFileUpload(file))
              );
              req.body[fieldName] = filePaths;
            }
          }
        }
      }
    }

    next();
  } catch (error) {
    logger.error('Error processing uploaded files:', error);
    next(new ApiError('Error processing uploaded files', 500));
  }
};

// Error handling middleware for multer errors
export const handleMulterError = (err: any, req: Request, res: Response, next: NextFunction) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return next(new ApiError('File too large. Maximum size is 10MB', 400));
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return next(new ApiError('Unexpected field', 400));
  }

  if (err.message === 'Only images and PDF files are allowed') {
    return next(new ApiError(err.message, 400));
  }

  next(err);
};
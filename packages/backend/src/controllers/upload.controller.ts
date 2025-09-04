import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';
import { validateData, fileUploadSchemas } from '../utils/validation';
import { uploadFileWithFallback, deleteLocalFile, getFileInfo, validateFile, generateThumbnail } from '../utils/fileUpload';
import { cacheService } from '../utils/cache';
import { cacheUtils } from '../utils/cache';

/**
 * Upload Controller
 * 
 * Handles all file upload-related HTTP requests including:
 * - Single and multiple file uploads
 * - File validation and processing
 * - File management and deletion
 */
export class UploadController {
  /**
   * Upload single file
   */
  public uploadSingleFile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      if (!req.file) {
        throw new ApiError('No file uploaded', 400);
      }

      // Validate request data
      const validation = validateData(fileUploadSchemas.upload, {
        file: req.file,
        folder: req.body.folder || 'general',
        description: req.body.description,
        tags: req.body.tags ? JSON.parse(req.body.tags) : [],
      });
      
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const { folder, description, tags } = validation.data;

      // Upload file with fallback
      const result = await uploadFileWithFallback(req.file, folder);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.FILE);

      logger.info('File uploaded successfully', { 
        userId, 
        fileName: req.file.originalname, 
        fileSize: req.file.size,
        uploadResult: result 
      });
      
      res.status(201).json({
        success: true,
        message: 'File uploaded successfully',
        data: {
          ...result,
          originalName: req.file.originalname,
          size: req.file.size,
          mimetype: req.file.mimetype,
          description,
          tags,
          uploadedBy: userId,
          uploadedAt: new Date(),
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Upload multiple files
   */
  public uploadMultipleFiles = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      if (!req.files || req.files.length === 0) {
        throw new ApiError('No files uploaded', 400);
      }

      const files = Array.isArray(req.files) ? req.files : [req.files];
      const folder = req.body.folder || 'general';
      const description = req.body.description;
      const tags = req.body.tags ? JSON.parse(req.body.tags) : [];

      // Validate each file
      for (const file of files) {
        const validation = validateFile(file);
        if (!validation.success) {
          throw new ApiError(`File validation failed: ${validation.errors.join(', ')}`, 400);
        }
      }

      // Upload all files
      const uploadPromises = files.map(async (file) => {
        const result = await uploadFileWithFallback(file, folder);
        return {
          ...result,
          originalName: file.originalname,
          size: file.size,
          mimetype: file.mimetype,
          description,
          tags,
          uploadedBy: userId,
          uploadedAt: new Date(),
        };
      });

      const results = await Promise.all(uploadPromises);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.FILE);

      logger.info('Multiple files uploaded successfully', { 
        userId, 
        fileCount: files.length,
        folder 
      });
      
      res.status(201).json({
        success: true,
        message: 'Files uploaded successfully',
        data: results,
        count: results.length,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Upload property images
   */
  public uploadPropertyImages = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      if (!req.files || req.files.length === 0) {
        throw new ApiError('No images uploaded', 400);
      }

      const files = Array.isArray(req.files) ? req.files : [req.files];
      const propertyId = req.body.propertyId;
      const isFeatured = req.body.isFeatured === 'true';
      const order = parseInt(req.body.order) || 0;

      if (!propertyId) {
        throw new ApiError('Property ID is required', 400);
      }

      // Validate images
      for (const file of files) {
        const validation = validateFile(file, ['image/jpeg', 'image/png', 'image/webp']);
        if (!validation.success) {
          throw new ApiError(`Image validation failed: ${validation.errors.join(', ')}`, 400);
        }
      }

      // Upload images to property folder
      const uploadPromises = files.map(async (file, index) => {
        const result = await uploadFileWithFallback(file, `properties/${propertyId}`);
        
        // Generate thumbnail if it's an image
        let thumbnailUrl = null;
        if (file.mimetype.startsWith('image/')) {
          try {
            thumbnailUrl = await generateThumbnail(result.url, 300, 200);
          } catch (error) {
            logger.warn('Failed to generate thumbnail', { error, file: file.originalname });
          }
        }

        return {
          ...result,
          originalName: file.originalname,
          size: file.size,
          mimetype: file.mimetype,
          propertyId,
          isFeatured: index === 0 ? isFeatured : false, // First image is featured by default
          order: order + index,
          thumbnailUrl,
          uploadedBy: userId,
          uploadedAt: new Date(),
        };
      });

      const results = await Promise.all(uploadPromises);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.FILE);
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.PROPERTY);

      logger.info('Property images uploaded successfully', { 
        userId, 
        propertyId, 
        imageCount: files.length 
      });
      
      res.status(201).json({
        success: true,
        message: 'Property images uploaded successfully',
        data: results,
        count: results.length,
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
        throw new ApiError('No image uploaded', 400);
      }

      // Validate image
      const validation = validateFile(req.file, ['image/jpeg', 'image/png', 'image/webp']);
      if (!validation.success) {
        throw new ApiError(`Image validation failed: ${validation.errors.join(', ')}`, 400);
      }

      // Upload to profile folder
      const result = await uploadFileWithFallback(req.file, `profiles/${userId}`);

      // Generate thumbnail
      let thumbnailUrl = null;
      try {
        thumbnailUrl = await generateThumbnail(result.url, 150, 150);
      } catch (error) {
        logger.warn('Failed to generate profile thumbnail', { error, userId });
      }

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.FILE);
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.USER);

      logger.info('Profile image uploaded successfully', { userId, fileName: req.file.originalname });
      
      res.status(201).json({
        success: true,
        message: 'Profile image uploaded successfully',
        data: {
          ...result,
          originalName: req.file.originalname,
          size: req.file.size,
          mimetype: req.file.mimetype,
          thumbnailUrl,
          uploadedBy: userId,
          uploadedAt: new Date(),
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Upload document
   */
  public uploadDocument = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      if (!req.file) {
        throw new ApiError('No document uploaded', 400);
      }

      // Validate document
      const validation = validateFile(req.file, [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg',
        'image/png'
      ]);
      
      if (!validation.success) {
        throw new ApiError(`Document validation failed: ${validation.errors.join(', ')}`, 400);
      }

      const { documentType, description, expiryDate } = req.body;
      
      if (!documentType) {
        throw new ApiError('Document type is required', 400);
      }

      // Upload to documents folder
      const result = await uploadFileWithFallback(req.file, `documents/${userId}/${documentType}`);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.FILE);

      logger.info('Document uploaded successfully', { 
        userId, 
        documentType, 
        fileName: req.file.originalname 
      });
      
      res.status(201).json({
        success: true,
        message: 'Document uploaded successfully',
        data: {
          ...result,
          originalName: req.file.originalname,
          size: req.file.size,
          mimetype: req.file.mimetype,
          documentType,
          description,
          expiryDate: expiryDate ? new Date(expiryDate) : null,
          uploadedBy: userId,
          uploadedAt: new Date(),
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get file info
   */
  public getFileInfo = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { fileId } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const fileInfo = await getFileInfo(fileId);

      if (!fileInfo) {
        throw new ApiError('File not found', 404);
      }

      res.status(200).json({
        success: true,
        data: fileInfo,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete file
   */
  public deleteFile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { fileId } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Delete file
      const result = await deleteLocalFile(fileId);

      if (!result) {
        throw new ApiError('File not found or could not be deleted', 404);
      }

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.FILE);

      logger.info('File deleted successfully', { fileId, deletedBy: userId });
      
      res.status(200).json({
        success: true,
        message: 'File deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user files
   */
  public getUserFiles = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, type, folder, startDate, endDate } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        type: type as string,
        folder: folder as string,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
      };

      // This would typically call a service method to get user files from database
      // For now, we'll return a placeholder response
      const files = []; // Placeholder - implement actual file retrieval logic

      res.status(200).json({
        success: true,
        data: files,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: files.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get file statistics
   */
  public getFileStatistics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { startDate, endDate, type, folder } = req.query;
      
      const filters = {
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        type: type as string,
        folder: folder as string,
      };

      // This would typically call a service method to get file statistics
      // For now, we'll return a placeholder response
      const stats = {
        totalFiles: 0,
        totalSize: 0,
        fileTypes: {},
        uploadTrends: [],
      };

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Generate file thumbnail
   */
  public generateThumbnail = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { fileId } = req.params;
      const { width = 300, height = 200, quality = 80 } = req.query;
      
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Get file info first
      const fileInfo = await getFileInfo(fileId);
      if (!fileInfo) {
        throw new ApiError('File not found', 404);
      }

      // Check if file is an image
      if (!fileInfo.mimetype.startsWith('image/')) {
        throw new ApiError('Thumbnail can only be generated for image files', 400);
      }

      // Generate thumbnail
      const thumbnailUrl = await generateThumbnail(
        fileInfo.url, 
        parseInt(width as string), 
        parseInt(height as string),
        parseInt(quality as string)
      );

      logger.info('Thumbnail generated successfully', { fileId, dimensions: `${width}x${height}` });
      
      res.status(200).json({
        success: true,
        message: 'Thumbnail generated successfully',
        data: {
          thumbnailUrl,
          dimensions: { width: parseInt(width as string), height: parseInt(height as string) },
          quality: parseInt(quality as string),
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Test file upload configuration
   */
  public testUploadConfiguration = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Test upload configuration
      const config = {
        maxFileSize: process.env.MAX_FILE_SIZE || '10MB',
        allowedTypes: process.env.ALLOWED_FILE_TYPES || 'image/*,application/pdf',
        storageType: process.env.STORAGE_TYPE || 'local',
        s3Bucket: process.env.AWS_S3_BUCKET || 'not configured',
        localPath: process.env.LOCAL_UPLOAD_PATH || './uploads',
      };

      res.status(200).json({
        success: true,
        message: 'Upload configuration retrieved successfully',
        data: config,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new UploadController();

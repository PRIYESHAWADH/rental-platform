import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { logger } from './logger';

/**
 * File Upload Configuration
 * 
 * This utility provides file upload functionality using Multer.
 * It supports both local storage and cloud storage (AWS S3) with fallback.
 */

// File upload configuration interface
interface FileUploadConfig {
  maxFileSize: number;
  allowedFileTypes: string[];
  uploadPath: string;
  maxFiles: number;
}

// File upload result interface
interface FileUploadResult {
  filename: string;
  originalname: string;
  mimetype: string;
  size: number;
  path: string;
  url: string;
}

// Default configuration
const defaultConfig: FileUploadConfig = {
  maxFileSize: 10 * 1024 * 1024, // 10MB
  allowedFileTypes: [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
  ],
  uploadPath: 'uploads',
  maxFiles: 10,
};

// Create upload directory if it doesn't exist
const ensureUploadDirectory = (uploadPath: string): void => {
  if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
  }
};

// File filter function
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback): void => {
  // Check file type
  if (!defaultConfig.allowedFileTypes.includes(file.mimetype)) {
    cb(new Error(`File type ${file.mimetype} is not allowed`));
    return;
  }

  // Check file size
  if (file.size > defaultConfig.maxFileSize) {
    cb(new Error(`File size ${file.size} bytes exceeds limit of ${defaultConfig.maxFileSize} bytes`));
    return;
  }

  cb(null, true);
};

// Generate unique filename
const generateUniqueFilename = (originalname: string): string => {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 15);
  const extension = path.extname(originalname);
  const basename = path.basename(originalname, extension);
  
  return `${basename}_${timestamp}_${randomString}${extension}`;
};

// Local storage configuration
const localStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = defaultConfig.uploadPath;
    ensureUploadDirectory(uploadPath);
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueFilename = generateUniqueFilename(file.originalname);
    cb(null, uniqueFilename);
  },
});

// Memory storage configuration (for processing before saving)
const memoryStorage = multer.memoryStorage();

// Create multer instance for local storage
const localUpload = multer({
  storage: localStorage,
  fileFilter,
  limits: {
    fileSize: defaultConfig.maxFileSize,
    files: defaultConfig.maxFiles,
  },
});

// Create multer instance for memory storage
const memoryUpload = multer({
  storage: memoryStorage,
  fileFilter,
  limits: {
    fileSize: defaultConfig.maxFileSize,
    files: defaultConfig.maxFiles,
  },
});

// AWS S3 configuration (if available)
let s3Upload: multer.Multer | null = null;

try {
  // Check if AWS SDK is available
  const AWS = require('aws-sdk');
  
  if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
    const s3 = new AWS.S3({
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION || 'us-east-1',
    });

    // S3 storage configuration
    const s3Storage = multer.memoryStorage();
    
    s3Upload = multer({
      storage: s3Storage,
      fileFilter,
      limits: {
        fileSize: defaultConfig.maxFileSize,
        files: defaultConfig.maxFiles,
      },
    });

    logger.info('AWS S3 upload configured successfully');
  }
} catch (error) {
  logger.warn('AWS S3 not configured, using local storage only');
}

// Upload file to S3
export const uploadToS3 = async (
  file: Express.Multer.File,
  bucket: string,
  key: string
): Promise<string> => {
  try {
    const AWS = require('aws-sdk');
    const s3 = new AWS.S3({
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION || 'us-east-1',
    });

    const params = {
      Bucket: bucket,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: 'public-read',
    };

    const result = await s3.upload(params).promise();
    
    logger.info('File uploaded to S3 successfully', {
      filename: file.originalname,
      s3Key: key,
      s3Url: result.Location,
    });

    return result.Location;
  } catch (error) {
    logger.error('Failed to upload file to S3', {
      filename: file.originalname,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    throw error;
  }
};

// Delete file from S3
export const deleteFromS3 = async (bucket: string, key: string): Promise<void> => {
  try {
    const AWS = require('aws-sdk');
    const s3 = new AWS.S3({
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION || 'us-east-1',
    });

    const params = {
      Bucket: bucket,
      Key: key,
    };

    await s3.deleteObject(params).promise();
    
    logger.info('File deleted from S3 successfully', { s3Key: key });
  } catch (error) {
    logger.error('Failed to delete file from S3', {
      s3Key: key,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    throw error;
  }
};

// Upload file with fallback
export const uploadFileWithFallback = async (
  file: Express.Multer.File,
  folder: string = 'general'
): Promise<FileUploadResult> => {
  try {
    // Try S3 first if available
    if (s3Upload && process.env.AWS_S3_BUCKET) {
      const key = `${folder}/${generateUniqueFilename(file.originalname)}`;
      const s3Url = await uploadToS3(file, process.env.AWS_S3_BUCKET, key);
      
      return {
        filename: path.basename(key),
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        path: key,
        url: s3Url,
      };
    }
  } catch (error) {
    logger.warn('S3 upload failed, falling back to local storage', {
      filename: file.originalname,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }

  // Fallback to local storage
  const uploadPath = path.join(defaultConfig.uploadPath, folder);
  ensureUploadDirectory(uploadPath);
  
  const filename = generateUniqueFilename(file.originalname);
  const filePath = path.join(uploadPath, filename);
  
  // Save file to local storage
  fs.writeFileSync(filePath, file.buffer);
  
  const url = `/uploads/${folder}/${filename}`;
  
  logger.info('File uploaded to local storage', {
    filename: file.originalname,
    localPath: filePath,
    localUrl: url,
  });

  return {
    filename,
    originalname: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    path: filePath,
    url,
  };
};

// Delete local file
export const deleteLocalFile = (filePath: string): boolean => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      logger.info('Local file deleted successfully', { filePath });
      return true;
    }
    return false;
  } catch (error) {
    logger.error('Failed to delete local file', {
      filePath,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return false;
  }
};

// Get file info
export const getFileInfo = (filePath: string): FileUploadResult | null => {
  try {
    if (!fs.existsSync(filePath)) {
      return null;
    }

    const stats = fs.statSync(filePath);
    const filename = path.basename(filePath);
    const folder = path.dirname(filePath).split(path.sep).pop() || 'general';
    
    return {
      filename,
      originalname: filename,
      mimetype: 'application/octet-stream', // Default mimetype
      size: stats.size,
      path: filePath,
      url: `/uploads/${folder}/${filename}`,
    };
  } catch (error) {
    logger.error('Failed to get file info', {
      filePath,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return null;
  }
};

// Validate file
export const validateFile = (file: Express.Multer.File): { isValid: boolean; error?: string } => {
  // Check file type
  if (!defaultConfig.allowedFileTypes.includes(file.mimetype)) {
    return {
      isValid: false,
      error: `File type ${file.mimetype} is not allowed`,
    };
  }

  // Check file size
  if (file.size > defaultConfig.maxFileSize) {
    return {
      isValid: false,
      error: `File size ${file.size} bytes exceeds limit of ${defaultConfig.maxFileSize} bytes`,
    };
  }

  return { isValid: true };
};

// Get file extension from mimetype
export const getFileExtension = (mimetype: string): string => {
  const extensions: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'application/pdf': '.pdf',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'text/plain': '.txt',
  };

  return extensions[mimetype] || '';
};

// Check if file is an image
export const isImageFile = (mimetype: string): boolean => {
  return mimetype.startsWith('image/');
};

// Check if file is a document
export const isDocumentFile = (mimetype: string): boolean => {
  return mimetype.startsWith('application/') || mimetype.startsWith('text/');
};

// Generate thumbnail for image (basic implementation)
export const generateThumbnail = async (
  file: Express.Multer.File,
  width: number = 200,
  height: number = 200
): Promise<Buffer | null> => {
  try {
    if (!isImageFile(file.mimetype)) {
      return null;
    }

    // This is a basic implementation
    // In production, you would use a proper image processing library like Sharp
    logger.info('Thumbnail generation requested', {
      filename: file.originalname,
      dimensions: `${width}x${height}`,
    });

    // For now, return the original file buffer
    // In production, implement actual thumbnail generation
    return file.buffer;
  } catch (error) {
    logger.error('Failed to generate thumbnail', {
      filename: file.originalname,
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return null;
  }
};

// Clean up old files
export const cleanupOldFiles = (maxAge: number = 7 * 24 * 60 * 60 * 1000): void => {
  try {
    const uploadPath = defaultConfig.uploadPath;
    if (!fs.existsSync(uploadPath)) {
      return;
    }

    const now = Date.now();
    const files = fs.readdirSync(uploadPath, { withFileTypes: true });

    files.forEach(file => {
      if (file.isFile()) {
        const filePath = path.join(uploadPath, file.name);
        const stats = fs.statSync(filePath);
        const age = now - stats.mtime.getTime();

        if (age > maxAge) {
          fs.unlinkSync(filePath);
          logger.info('Old file cleaned up', { filename: file.name, age: `${Math.floor(age / (24 * 60 * 60 * 1000))} days` });
        }
      }
    });
  } catch (error) {
    logger.error('Failed to cleanup old files', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

// Export multer instances
export { localUpload, memoryUpload, s3Upload };

// Export configuration
export { defaultConfig as fileUploadConfig };

// Export types
export type { FileUploadConfig, FileUploadResult };
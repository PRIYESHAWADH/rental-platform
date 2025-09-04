import { Router } from 'express';
import uploadController from '../controllers/upload.controller';
import { authMiddleware } from '../middleware/authMiddleware';
import { validationMiddleware } from '../middleware/validationMiddleware';
import { validationSchemas } from '../utils/validation';
import { fileUploadValidationMiddleware } from '../middleware/validationMiddleware';
import { localUpload, memoryUpload } from '../utils/fileUpload';

const router = Router();

/**
 * @route   POST /api/upload/single
 * @desc    Upload single file
 * @access  Private
 */
router.post(
  '/single',
  authMiddleware,
  localUpload.single('file'),
  fileUploadValidationMiddleware({
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
    maxFiles: 1,
  }),
  uploadController.uploadSingleFile
);

/**
 * @route   POST /api/upload/multiple
 * @desc    Upload multiple files
 * @access  Private
 */
router.post(
  '/multiple',
  authMiddleware,
  localUpload.array('files', 10),
  fileUploadValidationMiddleware({
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    maxFiles: 10,
  }),
  uploadController.uploadMultipleFiles
);

/**
 * @route   POST /api/upload/property-images
 * @desc    Upload property images
 * @access  Private
 */
router.post(
  '/property-images',
  authMiddleware,
  localUpload.array('images', 10),
  fileUploadValidationMiddleware({
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    maxFiles: 10,
  }),
  uploadController.uploadPropertyImages
);

/**
 * @route   POST /api/upload/profile-image
 * @desc    Upload profile image
 * @access  Private
 */
router.post(
  '/profile-image',
  authMiddleware,
  localUpload.single('image'),
  fileUploadValidationMiddleware({
    maxSize: 2 * 1024 * 1024, // 2MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    maxFiles: 1,
  }),
  uploadController.uploadProfileImage
);

/**
 * @route   POST /api/upload/document
 * @desc    Upload document
 * @access  Private
 */
router.post(
  '/document',
  authMiddleware,
  localUpload.single('document'),
  fileUploadValidationMiddleware({
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    maxFiles: 1,
  }),
  uploadController.uploadDocument
);

/**
 * @route   GET /api/upload/file/:id
 * @desc    Get file info
 * @access  Private
 */
router.get(
  '/file/:id',
  authMiddleware,
  uploadController.getFileInfo
);

/**
 * @route   DELETE /api/upload/file/:id
 * @desc    Delete file
 * @access  Private
 */
router.delete(
  '/file/:id',
  authMiddleware,
  uploadController.deleteFile
);

/**
 * @route   GET /api/upload/user/files
 * @desc    Get user's files
 * @access  Private
 */
router.get(
  '/user/files',
  authMiddleware,
  uploadController.getUserFiles
);

/**
 * @route   GET /api/upload/statistics
 * @desc    Get upload statistics
 * @access  Private (Admin)
 */
router.get(
  '/statistics',
  authMiddleware,
  uploadController.getFileStatistics
);

/**
 * @route   POST /api/upload/thumbnail/:id
 * @desc    Generate thumbnail
 * @access  Private
 */
router.post(
  '/thumbnail/:id',
  authMiddleware,
  uploadController.generateThumbnail
);

/**
 * @route   POST /api/upload/test
 * @desc    Test upload configuration
 * @access  Private (Admin)
 */
router.post(
  '/test',
  authMiddleware,
  uploadController.testUploadConfiguration
);

export default router;

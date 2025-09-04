import { Router } from 'express';
import propertyController from '../controllers/property.controller';
import { authMiddleware } from '../middleware/authMiddleware';
import { validationMiddleware } from '../middleware/validationMiddleware';
import { validationSchemas } from '../utils/validation';
import { fileUploadValidationMiddleware } from '../middleware/validationMiddleware';
import { localUpload } from '../utils/fileUpload';

const router = Router();

/**
 * @route   GET /api/properties
 * @desc    Get all properties with pagination and filtering
 * @access  Public
 */
router.get(
  '/',
  validationMiddleware(validationSchemas.property.search),
  propertyController.getAllProperties
);

/**
 * @route   GET /api/properties/featured
 * @desc    Get featured properties
 * @access  Public
 */
router.get(
  '/featured',
  propertyController.getFeaturedProperties
);

/**
 * @route   GET /api/properties/search
 * @desc    Search properties with advanced filters
 * @access  Public
 */
router.get(
  '/search',
  validationMiddleware(validationSchemas.property.search),
  propertyController.searchProperties
);

/**
 * @route   GET /api/properties/location/:city
 * @desc    Get properties by location
 * @access  Public
 */
router.get(
  '/location/:city',
  propertyController.getPropertiesByLocation
);

/**
 * @route   GET /api/properties/types
 * @desc    Get all property types
 * @access  Public
 */
router.get(
  '/types',
  propertyController.getPropertyTypes
);

/**
 * @route   GET /api/properties/amenities
 * @desc    Get all property amenities
 * @access  Public
 */
router.get(
  '/amenities',
  propertyController.getPropertyAmenities
);

/**
 * @route   GET /api/properties/:id
 * @desc    Get property by ID
 * @access  Public
 */
router.get(
  '/:id',
  validationMiddleware(validationSchemas.property.id),
  propertyController.getPropertyById
);

/**
 * @route   POST /api/properties
 * @desc    Create new property
 * @access  Private (Landlord)
 */
router.post(
  '/',
  authMiddleware,
  validationMiddleware(validationSchemas.property.create),
  propertyController.createProperty
);

/**
 * @route   PUT /api/properties/:id
 * @desc    Update property
 * @access  Private (Property Owner)
 */
router.put(
  '/:id',
  authMiddleware,
  validationMiddleware(validationSchemas.property.update),
  propertyController.updateProperty
);

/**
 * @route   DELETE /api/properties/:id
 * @desc    Delete property
 * @access  Private (Property Owner)
 */
router.delete(
  '/:id',
  authMiddleware,
  validationMiddleware(validationSchemas.property.id),
  propertyController.deleteProperty
);

/**
 * @route   POST /api/properties/:id/availability
 * @desc    Toggle property availability
 * @access  Private (Property Owner)
 */
router.post(
  '/:id/availability',
  authMiddleware,
  validationMiddleware(validationSchemas.property.id),
  propertyController.togglePropertyAvailability
);

/**
 * @route   POST /api/properties/:id/images
 * @desc    Upload property images
 * @access  Private (Property Owner)
 */
router.post(
  '/:id/images',
  authMiddleware,
  validationMiddleware(validationSchemas.property.id),
  localUpload.array('images', 10),
  fileUploadValidationMiddleware({
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
    maxFiles: 10,
  }),
  propertyController.uploadPropertyImages
);

/**
 * @route   DELETE /api/properties/:id/images/:imageId
 * @desc    Delete property image
 * @access  Private (Property Owner)
 */
router.delete(
  '/:id/images/:imageId',
  authMiddleware,
  propertyController.deletePropertyImage
);

/**
 * @route   POST /api/properties/:id/documents
 * @desc    Upload property documents
 * @access  Private (Property Owner)
 */
router.post(
  '/:id/documents',
  authMiddleware,
  validationMiddleware(validationSchemas.property.id),
  localUpload.array('documents', 5),
  fileUploadValidationMiddleware({
    maxSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    maxFiles: 5,
  }),
  propertyController.uploadPropertyDocuments
);

/**
 * @route   DELETE /api/properties/:id/documents/:documentId
 * @desc    Delete property document
 * @access  Private (Property Owner)
 */
router.delete(
  '/:id/documents/:documentId',
  authMiddleware,
  propertyController.deletePropertyDocument
);

/**
 * @route   GET /api/properties/user/me
 * @desc    Get current user's properties
 * @access  Private
 */
router.get(
  '/user/me',
  authMiddleware,
  propertyController.getUserProperties
);

/**
 * @route   GET /api/properties/user/:userId
 * @desc    Get properties by user ID
 * @access  Public
 */
router.get(
  '/user/:userId',
  validationMiddleware(validationSchemas.base.id),
  propertyController.getPropertiesByUser
);

/**
 * @route   GET /api/properties/landlord/:landlordId
 * @desc    Get properties by landlord ID
 * @access  Public
 */
router.get(
  '/landlord/:landlordId',
  validationMiddleware(validationSchemas.base.id),
  propertyController.getPropertiesByLandlord
);

/**
 * @route   GET /api/properties/statistics
 * @desc    Get property statistics
 * @access  Private (Admin)
 */
router.get(
  '/statistics',
  authMiddleware,
  propertyController.getPropertyStatistics
);

/**
 * @route   GET /api/properties/analytics
 * @desc    Get property analytics
 * @access  Private (Admin)
 */
router.get(
  '/analytics',
  authMiddleware,
  propertyController.getPropertyAnalytics
);

/**
 * @route   POST /api/properties/:id/favorite
 * @desc    Add property to favorites
 * @access  Private
 */
router.post(
  '/:id/favorite',
  authMiddleware,
  validationMiddleware(validationSchemas.property.id),
  propertyController.addToFavorites
);

/**
 * @route   DELETE /api/properties/:id/favorite
 * @desc    Remove property from favorites
 * @access  Private
 */
router.delete(
  '/:id/favorite',
  authMiddleware,
  validationMiddleware(validationSchemas.property.id),
  propertyController.removeFromFavorites
);

/**
 * @route   GET /api/properties/favorites
 * @desc    Get user's favorite properties
 * @access  Private
 */
router.get(
  '/favorites',
  authMiddleware,
  propertyController.getFavoriteProperties
);

/**
 * @route   POST /api/properties/:id/report
 * @desc    Report property
 * @access  Private
 */
router.post(
  '/:id/report',
  authMiddleware,
  validationMiddleware(validationSchemas.property.id),
  propertyController.reportProperty
);

/**
 * @route   POST /api/properties/:id/contact
 * @desc    Contact property owner
 * @access  Private
 */
router.post(
  '/:id/contact',
  authMiddleware,
  validationMiddleware(validationSchemas.property.id),
  propertyController.contactPropertyOwner
);

/**
 * @route   GET /api/properties/:id/similar
 * @desc    Get similar properties
 * @access  Public
 */
router.get(
  '/:id/similar',
  validationMiddleware(validationSchemas.property.id),
  propertyController.getSimilarProperties
);

/**
 * @route   GET /api/properties/:id/nearby
 * @desc    Get nearby properties
 * @access  Public
 */
router.get(
  '/:id/nearby',
  validationMiddleware(validationSchemas.property.id),
  propertyController.getNearbyProperties
);

/**
 * @route   GET /api/properties/map/bounds
 * @desc    Get properties within map bounds
 * @access  Public
 */
router.get(
  '/map/bounds',
  propertyController.getPropertiesInBounds
);

/**
 * @route   GET /api/properties/map/cluster
 * @desc    Get clustered properties for map
 * @access  Public
 */
router.get(
  '/map/cluster',
  propertyController.getClusteredProperties
);

export default router;
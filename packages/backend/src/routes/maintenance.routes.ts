import { Router } from 'express';
import maintenanceController from '../controllers/maintenance.controller';
import { authMiddleware } from '../middleware/authMiddleware';
import { validationMiddleware } from '../middleware/validationMiddleware';
import { validationSchemas } from '../utils/validation';

const router = Router();

/**
 * @route   GET /api/maintenance
 * @desc    Get all maintenance requests (admin only)
 * @access  Private (Admin)
 */
router.get(
  '/',
  authMiddleware,
  maintenanceController.getAllMaintenanceRequests
);

/**
 * @route   GET /api/maintenance/user
 * @desc    Get current user's maintenance requests
 * @access  Private
 */
router.get(
  '/user',
  authMiddleware,
  maintenanceController.getUserMaintenanceRequests
);

/**
 * @route   GET /api/maintenance/property/:propertyId
 * @desc    Get maintenance requests for a specific property
 * @access  Private
 */
router.get(
  '/property/:propertyId',
  authMiddleware,
  validationMiddleware(validationSchemas.maintenance.propertyMaintenance),
  maintenanceController.getPropertyMaintenanceRequests
);

/**
 * @route   GET /api/maintenance/:id
 * @desc    Get maintenance request by ID
 * @access  Private
 */
router.get(
  '/:id',
  authMiddleware,
  validationMiddleware(validationSchemas.maintenance.id),
  maintenanceController.getMaintenanceRequestById
);

/**
 * @route   POST /api/maintenance
 * @desc    Create new maintenance request
 * @access  Private
 */
router.post(
  '/',
  authMiddleware,
  validationMiddleware(validationSchemas.maintenance.create),
  maintenanceController.createMaintenanceRequest
);

/**
 * @route   PUT /api/maintenance/:id
 * @desc    Update maintenance request
 * @access  Private
 */
router.put(
  '/:id',
  authMiddleware,
  validationMiddleware(validationSchemas.maintenance.update),
  maintenanceController.updateMaintenanceRequest
);

/**
 * @route   PATCH /api/maintenance/:id/status
 * @desc    Update maintenance request status
 * @access  Private
 */
router.patch(
  '/:id/status',
  authMiddleware,
  validationMiddleware(validationSchemas.maintenance.updateStatus),
  maintenanceController.updateMaintenanceRequestStatus
);

/**
 * @route   DELETE /api/maintenance/:id
 * @desc    Delete maintenance request
 * @access  Private
 */
router.delete(
  '/:id',
  authMiddleware,
  validationMiddleware(validationSchemas.maintenance.id),
  maintenanceController.deleteMaintenanceRequest
);

/**
 * @route   POST /api/maintenance/:id/schedule
 * @desc    Schedule maintenance
 * @access  Private
 */
router.post(
  '/:id/schedule',
  authMiddleware,
  validationMiddleware(validationSchemas.maintenance.schedule),
  maintenanceController.scheduleMaintenance
);

/**
 * @route   POST /api/maintenance/:id/complete
 * @desc    Complete maintenance
 * @access  Private
 */
router.post(
  '/:id/complete',
  authMiddleware,
  validationMiddleware(validationSchemas.maintenance.complete),
  maintenanceController.completeMaintenance
);

/**
 * @route   POST /api/maintenance/:id/comment
 * @desc    Add maintenance comment
 * @access  Private
 */
router.post(
  '/:id/comment',
  authMiddleware,
  validationMiddleware(validationSchemas.maintenance.comment),
  maintenanceController.addMaintenanceComment
);

/**
 * @route   GET /api/maintenance/:id/comments
 * @desc    Get maintenance comments
 * @access  Private
 */
router.get(
  '/:id/comments',
  authMiddleware,
  validationMiddleware(validationSchemas.maintenance.id),
  maintenanceController.getMaintenanceComments
);

/**
 * @route   GET /api/maintenance/calendar
 * @desc    Get maintenance calendar
 * @access  Private
 */
router.get(
  '/calendar',
  authMiddleware,
  maintenanceController.getMaintenanceCalendar
);

/**
 * @route   GET /api/maintenance/categories
 * @desc    Get maintenance categories
 * @access  Public
 */
router.get(
  '/categories',
  maintenanceController.getMaintenanceCategories
);

/**
 * @route   GET /api/maintenance/priorities
 * @desc    Get maintenance priorities
 * @access  Public
 */
router.get(
  '/priorities',
  maintenanceController.getMaintenancePriorities
);

/**
 * @route   GET /api/maintenance/statuses
 * @desc    Get maintenance statuses
 * @access  Public
 */
router.get(
  '/statuses',
  maintenanceController.getMaintenanceStatuses
);

/**
 * @route   GET /api/maintenance/statistics
 * @desc    Get maintenance statistics
 * @access  Private
 */
router.get(
  '/statistics',
  authMiddleware,
  maintenanceController.getMaintenanceStatistics
);

export default router;
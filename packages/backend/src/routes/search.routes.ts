import { Router } from 'express';
import searchController from '../controllers/search.controller';
import { authMiddleware } from '../middleware/authMiddleware';
import { validationMiddleware } from '../middleware/validationMiddleware';
import { validationSchemas } from '../utils/validation';

const router = Router();

/**
 * @route   GET /api/search
 * @desc    General search
 * @access  Public
 */
router.get(
  '/',
  validationMiddleware(validationSchemas.search.general),
  searchController.searchProperties
);

/**
 * @route   GET /api/search/advanced
 * @desc    Advanced search with filters
 * @access  Public
 */
router.get(
  '/advanced',
  validationMiddleware(validationSchemas.search.advanced),
  searchController.advancedPropertySearch
);

/**
 * @route   GET /api/search/location
 * @desc    Search by location
 * @access  Public
 */
router.get(
  '/location',
  searchController.searchByLocation
);

/**
 * @route   GET /api/search/suggestions
 * @desc    Get search suggestions
 * @access  Public
 */
router.get(
  '/suggestions',
  searchController.getSearchSuggestions
);

/**
 * @route   GET /api/search/autocomplete
 * @desc    Autocomplete search
 * @access  Public
 */
router.get(
  '/autocomplete',
  searchController.autocompleteSearch
);

/**
 * @route   GET /api/search/filters
 * @desc    Get available search filters
 * @access  Public
 */
router.get(
  '/filters',
  searchController.getSearchFilters
);

/**
 * @route   GET /api/search/analytics
 * @desc    Get search analytics
 * @access  Private (Admin)
 */
router.get(
  '/analytics',
  authMiddleware,
  searchController.getSearchAnalytics
);

/**
 * @route   POST /api/search/save
 * @desc    Save search
 * @access  Private
 */
router.post(
  '/save',
  authMiddleware,
  searchController.saveSearch
);

/**
 * @route   GET /api/search/saved
 * @desc    Get saved searches
 * @access  Private
 */
router.get(
  '/saved',
  authMiddleware,
  searchController.getSavedSearches
);

/**
 * @route   DELETE /api/search/saved/:id
 * @desc    Delete saved search
 * @access  Private
 */
router.delete(
  '/saved/:id',
  authMiddleware,
  searchController.deleteSavedSearch
);

/**
 * @route   GET /api/search/history
 * @desc    Get search history
 * @access  Private
 */
router.get(
  '/history',
  authMiddleware,
  searchController.getSearchHistory
);

/**
 * @route   DELETE /api/search/history
 * @desc    Clear search history
 * @access  Private
 */
router.delete(
  '/history',
  authMiddleware,
  searchController.clearSearchHistory
);

export default router;

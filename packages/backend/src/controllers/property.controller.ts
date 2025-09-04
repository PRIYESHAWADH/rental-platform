import { Request, Response, NextFunction } from 'express';
import { PropertyService } from '../services/property.service';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';
import { validateData, propertySchemas } from '../utils/validation';
import { cacheService } from '../utils/cache';
import { cacheUtils } from '../utils/cache';

/**
 * Property Controller
 * 
 * Handles all property-related HTTP requests including:
 * - CRUD operations for properties
 * - Property search and filtering
 * - Property images and media
 * - Property statistics
 */
export class PropertyController {
  private propertyService: PropertyService;

  constructor() {
    this.propertyService = new PropertyService();
  }

  /**
   * Create a new property
   */
  public createProperty = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(propertySchemas.create, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const propertyData = validation.data;
      const property = await this.propertyService.createProperty(propertyData, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.PROPERTY);

      logger.info('Property created successfully', { propertyId: property.id, userId });
      
      res.status(201).json({
        success: true,
        message: 'Property created successfully',
        data: property,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get all properties with pagination and filtering
   */
  public getAllProperties = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { page = 1, limit = 20, status, type, minPrice, maxPrice } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        status: status as string,
        type: type as string,
        minPrice: minPrice ? parseFloat(minPrice as string) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice as string) : undefined,
      };

      const properties = await this.propertyService.getAllProperties(filters);
      
      res.status(200).json({
        success: true,
        data: properties,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: properties.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get property by ID
   */
  public getPropertyById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      
      // Try to get from cache first
      const cacheKey = cacheUtils.propertyKey(id, 'details');
      let property = await cacheService.get(cacheKey);
      
      if (!property) {
        property = await this.propertyService.getPropertyById(id);
        
        // Cache the result
        await cacheService.set(cacheKey, property, cacheUtils.TTL.MEDIUM);
      }

      if (!property) {
        throw new ApiError('Property not found', 404);
      }

      res.status(200).json({
        success: true,
        data: property,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update property
   */
  public updateProperty = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      // Validate request data
      const validation = validateData(propertySchemas.update, req.body);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const updateData = validation.data;
      const property = await this.propertyService.updateProperty(id, updateData, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.PROPERTY);

      logger.info('Property updated successfully', { propertyId: id, userId });
      
      res.status(200).json({
        success: true,
        message: 'Property updated successfully',
        data: property,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete property
   */
  public deleteProperty = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      await this.propertyService.deleteProperty(id, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.PROPERTY);

      logger.info('Property deleted successfully', { propertyId: id, userId });
      
      res.status(200).json({
        success: true,
        message: 'Property deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Search properties
   */
  public searchProperties = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Validate search parameters
      const validation = validateData(propertySchemas.search, req.query);
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const searchParams = validation.data;
      
      // Try to get from cache first
      const cacheKey = cacheUtils.searchKey(searchParams.query || '', searchParams);
      let searchResults = await cacheService.get(cacheKey);
      
      if (!searchResults) {
        searchResults = await this.propertyService.searchProperties(searchParams);
        
        // Cache the results
        await cacheService.set(cacheKey, searchResults, cacheUtils.TTL.SHORT);
      }

      res.status(200).json({
        success: true,
        data: searchResults,
        searchParams,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get featured properties
   */
  public getFeaturedProperties = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit = 6 } = req.query;
      
      // Try to get from cache first
      const cacheKey = cacheUtils.generateKey('featured', 'properties', limit);
      let featuredProperties = await cacheService.get(cacheKey);
      
      if (!featuredProperties) {
        featuredProperties = await this.propertyService.getFeaturedProperties(parseInt(limit as string));
        
        // Cache the results
        await cacheService.set(cacheKey, featuredProperties, cacheUtils.TTL.MEDIUM);
      }

      res.status(200).json({
        success: true,
        data: featuredProperties,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get properties by location
   */
  public getPropertiesByLocation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { latitude, longitude, radius = 10, limit = 20 } = req.query;
      
      if (!latitude || !longitude) {
        throw new ApiError('Latitude and longitude are required', 400);
      }

      const location = {
        latitude: parseFloat(latitude as string),
        longitude: parseFloat(longitude as string),
      };

      const properties = await this.propertyService.getPropertiesByLocation(
        location,
        parseFloat(radius as string),
        parseInt(limit as string)
      );

      res.status(200).json({
        success: true,
        data: properties,
        location,
        radius: parseFloat(radius as string),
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
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      if (!req.files || req.files.length === 0) {
        throw new ApiError('No images provided', 400);
      }

      const images = await this.propertyService.uploadPropertyImages(id, req.files, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.PROPERTY);

      logger.info('Property images uploaded successfully', { propertyId: id, imageCount: images.length });
      
      res.status(200).json({
        success: true,
        message: 'Images uploaded successfully',
        data: images,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete property image
   */
  public deletePropertyImage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id, imageId } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      await this.propertyService.deletePropertyImage(id, imageId, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.PROPERTY);

      logger.info('Property image deleted successfully', { propertyId: id, imageId });
      
      res.status(200).json({
        success: true,
        message: 'Image deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get property statistics
   */
  public getPropertyStatistics = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const stats = await this.propertyService.getPropertyStatistics(userId);

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get user properties
   */
  public getUserProperties = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const { page = 1, limit = 20, status } = req.query;
      
      const filters = {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        status: status as string,
      };

      const properties = await this.propertyService.getUserProperties(userId, filters);

      res.status(200).json({
        success: true,
        data: properties,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total: properties.length,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Toggle property availability
   */
  public togglePropertyAvailability = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;
      
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const property = await this.propertyService.togglePropertyAvailability(id, userId);

      // Invalidate related cache
      await cacheService.invalidatePattern(cacheUtils.PATTERNS.PROPERTY);

      logger.info('Property availability toggled', { propertyId: id, status: property.status });
      
      res.status(200).json({
        success: true,
        message: 'Property availability updated successfully',
        data: property,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get property types
   */
  public getPropertyTypes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Try to get from cache first
      const cacheKey = 'property:types';
      let propertyTypes = await cacheService.get(cacheKey);
      
      if (!propertyTypes) {
        propertyTypes = await this.propertyService.getPropertyTypes();
        
        // Cache the results
        await cacheService.set(cacheKey, propertyTypes, cacheUtils.TTL.LONG);
      }

      res.status(200).json({
        success: true,
        data: propertyTypes,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Get property amenities
   */
  public getPropertyAmenities = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Try to get from cache first
      const cacheKey = 'property:amenities';
      let amenities = await cacheService.get(cacheKey);
      
      if (!amenities) {
        amenities = await this.propertyService.getPropertyAmenities();
        
        // Cache the results
        await cacheService.set(cacheKey, amenities, cacheUtils.TTL.LONG);
      }

      res.status(200).json({
        success: true,
        data: amenities,
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Report property
   */
  public reportProperty = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const propertyId = req.params.id;
      const { reason, description } = req.body;

      // Validate request data
      const validation = validateData(propertySchemas.report, { reason, description });
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const report = await this.propertyService.reportProperty(propertyId, userId, validation.data);

      logger.info('Property reported successfully', { propertyId, userId });
      
      res.status(201).json({
        success: true,
        message: 'Property reported successfully',
        data: report
      });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Contact property owner
   */
  public contactPropertyOwner = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        throw new ApiError('User not authenticated', 401);
      }

      const propertyId = req.params.id;
      const { message, contactInfo } = req.body;

      // Validate request data
      const validation = validateData(propertySchemas.contact, { message, contactInfo });
      if (!validation.success) {
        throw new ApiError(`Validation error: ${validation.errors.join(', ')}`, 400);
      }

      const contact = await this.propertyService.contactPropertyOwner(propertyId, userId, validation.data);

      logger.info('Property owner contacted successfully', { propertyId, userId });
      
      res.status(200).json({
        success: true,
        message: 'Message sent to property owner',
        data: contact
      });
    } catch (error) {
      next(error);
    }
  };
}

export default new PropertyController();
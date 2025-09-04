import { PrismaClient, Property, PropertyImage, PropertyDocument, Prisma } from '@prisma/client';
import { db } from './database.service';
import { ApiError } from '../utils/apiError';
import { logger } from '../utils/logger';

/**
 * Property Service
 * 
 * This service handles property-related operations including creation,
 * updates, deletion, and retrieval of properties.
 */
export class PropertyService {
  private prisma: PrismaClient;

  constructor() {
    this.prisma = db.getClient();
  }

  /**
   * Create a new property
   * @param propertyData Property data
   * @param landlordId Landlord ID
   */
  public async createProperty(propertyData: any, landlordId: string): Promise<Property> {
    try {
      // Check if user exists and is a landlord
      const landlord = await this.prisma.user.findUnique({
        where: { id: landlordId },
        include: { landlord: true },
      });

      if (!landlord || landlord.role !== 'LANDLORD' || !landlord.landlord) {
        throw new ApiError('User not found or is not a landlord', 404);
      }

      // Create property location first
      const location = await this.prisma.propertyLocation.create({
        data: {
          address: propertyData.location.address,
          locality: propertyData.location.locality,
          city: propertyData.location.city,
          state: propertyData.location.state,
          country: propertyData.location.country,
          postalCode: propertyData.location.postalCode,
          latitude: propertyData.location.latitude,
          longitude: propertyData.location.longitude,
          landmark: propertyData.location.landmark,
        },
      });

      // Create property
      const property = await this.prisma.property.create({
        data: {
          ownerId: landlordId,
          title: propertyData.title,
          description: propertyData.description,
          propertyType: propertyData.propertyType,
          listingType: propertyData.listingType,
          price: propertyData.price,
          securityDeposit: propertyData.securityDeposit,
          maintenanceFee: propertyData.maintenanceFee,
          availableFrom: propertyData.availableFrom,
          minLeaseDuration: propertyData.minLeaseDuration,
          maxLeaseDuration: propertyData.maxLeaseDuration,
          furnished: propertyData.furnished,
          furnishingDetails: propertyData.furnishingDetails,
          builtUpArea: propertyData.builtUpArea,
          carpetArea: propertyData.carpetArea,
          bedrooms: propertyData.bedrooms,
          bathrooms: propertyData.bathrooms,
          balconies: propertyData.balconies,
          floors: propertyData.floors,
          floorNumber: propertyData.floorNumber,
          carParking: propertyData.carParking,
          twoWheelerParking: propertyData.twoWheelerParking,
          petFriendly: propertyData.petFriendly,
          nonVegAllowed: propertyData.nonVegAllowed,
          bachelorsAllowed: propertyData.bachelorsAllowed,
          familiesAllowed: propertyData.familiesAllowed,
          preferredTenants: propertyData.preferredTenants,
          amenities: propertyData.amenities,
          rules: propertyData.rules,
          nearbyPlaces: propertyData.nearbyPlaces,
          locationId: location.id,
        },
        include: {
          owner: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          location: true,
          images: true,
        },
      });

      logger.info('Property created successfully', { propertyId: property.id, landlordId });

      return property;
    } catch (error) {
      logger.error('Error creating property:', error);
      throw error;
    }
  }

  /**
   * Get property by ID
   * @param propertyId Property ID
   */
  public async getPropertyById(propertyId: string): Promise<Property | null> {
    try {
      const property = await this.prisma.property.findUnique({
        where: { id: propertyId },
        include: {
          owner: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          location: true,
          images: true,
          documents: true,
          reviews: true,
        },
      });

      return property;
    } catch (error) {
      logger.error('Error getting property by ID:', error);
      throw error;
    }
  }

  /**
   * Update property
   * @param propertyId Property ID
   * @param updateData Update data
   * @param landlordId Landlord ID
   */
  public async updateProperty(propertyId: string, updateData: any, landlordId: string): Promise<Property> {
    try {
      // Check if property exists and belongs to landlord
      const property = await this.prisma.property.findUnique({
        where: { id: propertyId },
      });

      if (!property) {
        throw new ApiError('Property not found', 404);
      }

      if (property.ownerId !== landlordId) {
        throw new ApiError('You do not have permission to update this property', 403);
      }

      // Update property location if provided
      if (updateData.location) {
        await this.prisma.propertyLocation.update({
          where: { id: property.locationId },
          data: updateData.location,
        });
        delete updateData.location;
      }

      // Update property
      const updatedProperty = await this.prisma.property.update({
        where: { id: propertyId },
        data: updateData,
        include: {
          owner: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          location: true,
          images: true,
        },
      });

      logger.info('Property updated successfully', { propertyId, landlordId });

      return updatedProperty;
    } catch (error) {
      logger.error('Error updating property:', error);
      throw error;
    }
  }

  /**
   * Delete property
   * @param propertyId Property ID
   * @param landlordId Landlord ID
   */
  public async deleteProperty(propertyId: string, landlordId: string): Promise<void> {
    try {
      // Check if property exists and belongs to landlord
      const property = await this.prisma.property.findUnique({
        where: { id: propertyId },
      });

      if (!property) {
        throw new ApiError('Property not found', 404);
      }

      if (property.ownerId !== landlordId) {
        throw new ApiError('You do not have permission to delete this property', 403);
      }

      // Soft delete by updating status
      await this.prisma.property.update({
        where: { id: propertyId },
        data: {
          status: 'UNAVAILABLE',
        },
      });

      logger.info('Property deleted successfully', { propertyId, landlordId });
    } catch (error) {
      logger.error('Error deleting property:', error);
      throw error;
    }
  }

  /**
   * Get all properties with filters
   * @param filters Filters to apply
   */
  public async getAllProperties(filters: any = {}): Promise<{
    properties: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const page = filters.page || 1;
      const limit = filters.limit || 10;
      const skip = (page - 1) * limit;

      // Build where clause
      let where: Prisma.PropertyWhereInput = {
        status: { not: 'UNAVAILABLE' },
      };

      if (filters.propertyType) {
        where.propertyType = filters.propertyType;
      }

      if (filters.listingType) {
        where.listingType = filters.listingType;
      }

      if (filters.minPrice || filters.maxPrice) {
        where.price = {};
        if (filters.minPrice) {
          where.price.gte = parseFloat(filters.minPrice);
        }
        if (filters.maxPrice) {
          where.price.lte = parseFloat(filters.maxPrice);
        }
      }

      if (filters.bedrooms) {
        where.bedrooms = { gte: parseInt(filters.bedrooms) };
      }

      if (filters.bathrooms) {
        where.bathrooms = { gte: parseInt(filters.bathrooms) };
      }

      if (filters.furnished !== undefined) {
        where.furnished = filters.furnished;
      }

      if (filters.petFriendly !== undefined) {
        where.petFriendly = filters.petFriendly;
      }

      if (filters.ownerId) {
        where.ownerId = filters.ownerId;
      }

      if (filters.city) {
        where.location = {
          city: { contains: filters.city, mode: 'insensitive' },
        };
      }

      const [properties, total] = await Promise.all([
        this.prisma.property.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            owner: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
            location: true,
            images: {
              where: { isPrimary: true },
              take: 1,
            },
          },
        }),
        this.prisma.property.count({ where }),
      ]);

      return {
        properties,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Error getting all properties:', error);
      throw error;
    }
  }

  /**
   * Search properties
   * @param searchQuery Search query
   * @param filters Filters to apply
   */
  public async searchProperties(searchQuery: string, filters: any = {}): Promise<{
    properties: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    try {
      const page = filters.page || 1;
      const limit = filters.limit || 10;
      const skip = (page - 1) * limit;

      // Build where clause
      let where: Prisma.PropertyWhereInput = {
        status: { not: 'UNAVAILABLE' },
        OR: [
          { title: { contains: searchQuery, mode: 'insensitive' } },
          { description: { contains: searchQuery, mode: 'insensitive' } },
          { location: { city: { contains: searchQuery, mode: 'insensitive' } } },
          { location: { locality: { contains: searchQuery, mode: 'insensitive' } } },
        ],
      };

      // Apply additional filters
      if (filters.propertyType) {
        where.propertyType = filters.propertyType;
      }

      if (filters.minPrice || filters.maxPrice) {
        where.price = {};
        if (filters.minPrice) {
          where.price.gte = parseFloat(filters.minPrice);
        }
        if (filters.maxPrice) {
          where.price.lte = parseFloat(filters.maxPrice);
        }
      }

      const [properties, total] = await Promise.all([
        this.prisma.property.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            owner: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
            location: true,
            images: {
              where: { isPrimary: true },
              take: 1,
            },
          },
        }),
        this.prisma.property.count({ where }),
      ]);

      return {
        properties,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error('Error searching properties:', error);
      throw error;
    }
  }

  /**
   * Get properties by landlord
   * @param landlordId Landlord ID
   */
  public async getPropertiesByLandlord(landlordId: string): Promise<Property[]> {
    try {
      const properties = await this.prisma.property.findMany({
        where: { ownerId: landlordId },
        include: {
          location: true,
          images: {
            where: { isPrimary: true },
            take: 1,
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return properties;
    } catch (error) {
      logger.error('Error getting properties by landlord:', error);
      throw error;
    }
  }

  /**
   * Upload property images
   * @param propertyId Property ID
   * @param images Image data
   * @param landlordId Landlord ID
   */
  public async uploadPropertyImages(propertyId: string, images: any[], landlordId: string): Promise<PropertyImage[]> {
    try {
      // Check if property exists and belongs to landlord
      const property = await this.prisma.property.findUnique({
        where: { id: propertyId },
      });

      if (!property) {
        throw new ApiError('Property not found', 404);
      }

      if (property.ownerId !== landlordId) {
        throw new ApiError('You do not have permission to upload images for this property', 403);
      }

      // Create image records
      const imageRecords = await Promise.all(
        images.map((image, index) =>
          this.prisma.propertyImage.create({
            data: {
              propertyId,
              url: image.url,
              caption: image.caption,
              isPrimary: image.isPrimary || index === 0,
              order: index,
            },
          })
        )
      );

      logger.info('Property images uploaded successfully', { propertyId, imageCount: images.length, landlordId });

      return imageRecords;
    } catch (error) {
      logger.error('Error uploading property images:', error);
      throw error;
    }
  }

  /**
   * Delete property image
   * @param imageId Image ID
   * @param landlordId Landlord ID
   */
  public async deletePropertyImage(imageId: string, landlordId: string): Promise<void> {
    try {
      // Check if image exists and belongs to landlord's property
      const image = await this.prisma.propertyImage.findUnique({
        where: { id: imageId },
        include: {
          property: true,
        },
      });

      if (!image) {
        throw new ApiError('Image not found', 404);
      }

      if (image.property.ownerId !== landlordId) {
        throw new ApiError('You do not have permission to delete this image', 403);
      }

      // Delete image
      await this.prisma.propertyImage.delete({
        where: { id: imageId },
      });

      logger.info('Property image deleted successfully', { imageId, propertyId: image.propertyId, landlordId });
    } catch (error) {
      logger.error('Error deleting property image:', error);
      throw error;
    }
  }

  /**
   * Upload property document
   * @param propertyId Property ID
   * @param documentData Document data
   * @param landlordId Landlord ID
   */
  public async uploadPropertyDocument(propertyId: string, documentData: any, landlordId: string): Promise<PropertyDocument> {
    try {
      // Check if property exists and belongs to landlord
      const property = await this.prisma.property.findUnique({
        where: { id: propertyId },
      });

      if (!property) {
        throw new ApiError('Property not found', 404);
      }

      if (property.ownerId !== landlordId) {
        throw new ApiError('You do not have permission to upload documents for this property', 403);
      }

      // Create document record
      const document = await this.prisma.propertyDocument.create({
        data: {
          propertyId,
          name: documentData.name,
          url: documentData.url,
          documentType: documentData.documentType,
          description: documentData.description,
        },
      });

      logger.info('Property document uploaded successfully', { documentId: document.id, propertyId, landlordId });

      return document;
    } catch (error) {
      logger.error('Error uploading property document:', error);
      throw error;
    }
  }

  /**
   * Delete property document
   * @param documentId Document ID
   * @param landlordId Landlord ID
   */
  public async deletePropertyDocument(documentId: string, landlordId: string): Promise<void> {
    try {
      // Check if document exists and belongs to landlord's property
      const document = await this.prisma.propertyDocument.findUnique({
        where: { id: documentId },
        include: {
          property: true,
        },
      });

      if (!document) {
        throw new ApiError('Document not found', 404);
      }

      if (document.property.ownerId !== landlordId) {
        throw new ApiError('You do not have permission to delete this document', 403);
      }

      // Delete document
      await this.prisma.propertyDocument.delete({
        where: { id: documentId },
      });

      logger.info('Property document deleted successfully', { documentId, propertyId: document.propertyId, landlordId });
    } catch (error) {
      logger.error('Error deleting property document:', error);
      throw error;
    }
  }

  /**
   * Get property statistics
   */
  public async getPropertyStatistics(): Promise<any> {
    try {
      const [totalProperties, publishedProperties, rentedProperties, totalRevenue] = await Promise.all([
        this.prisma.property.count(),
        this.prisma.property.count({ where: { status: 'PUBLISHED' } }),
        this.prisma.property.count({ where: { status: 'RENTED' } }),
        this.prisma.payment.aggregate({
          where: { status: 'COMPLETED' },
          _sum: { amount: true },
        }),
      ]);

      return {
        totalProperties,
        publishedProperties,
        rentedProperties,
        occupancyRate: totalProperties > 0 ? (rentedProperties / totalProperties) * 100 : 0,
        totalRevenue: totalRevenue._sum.amount || 0,
      };
    } catch (error) {
      logger.error('Error getting property statistics:', error);
      throw error;
    }
  }

  /**
   * Toggle property availability
   * @param propertyId Property ID
   * @param landlordId Landlord ID
   */
  public async togglePropertyAvailability(propertyId: string, landlordId: string): Promise<Property> {
    try {
      // Check if property exists and belongs to landlord
      const property = await this.prisma.property.findUnique({
        where: { id: propertyId },
      });

      if (!property) {
        throw new ApiError('Property not found', 404);
      }

      if (property.ownerId !== landlordId) {
        throw new ApiError('You do not have permission to modify this property', 403);
      }

      // Toggle status between PUBLISHED and UNAVAILABLE
      const newStatus = property.status === 'PUBLISHED' ? 'UNAVAILABLE' : 'PUBLISHED';

      const updatedProperty = await this.prisma.property.update({
        where: { id: propertyId },
        data: { status: newStatus },
        include: {
          owner: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          location: true,
          images: true,
        },
      });

      logger.info('Property availability toggled', { propertyId, newStatus, landlordId });

      return updatedProperty;
    } catch (error) {
      logger.error('Error toggling property availability:', error);
      throw error;
    }
  }

  /**
   * Get property types
   */
  public async getPropertyTypes(): Promise<string[]> {
    try {
      const types = await this.prisma.property.findMany({
        select: { propertyType: true },
        distinct: ['propertyType'],
      });

      return types.map(t => t.propertyType);
    } catch (error) {
      logger.error('Error getting property types:', error);
      throw error;
    }
  }

  /**
   * Get property amenities
   */
  public async getPropertyAmenities(): Promise<string[]> {
    try {
      const properties = await this.prisma.property.findMany({
        select: { amenities: true },
      });

      const allAmenities = properties.flatMap(p => p.amenities);
      const uniqueAmenities = [...new Set(allAmenities)];

      return uniqueAmenities;
    } catch (error) {
      logger.error('Error getting property amenities:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const propertyService = new PropertyService();
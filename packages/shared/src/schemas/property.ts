import { z } from 'zod';
import { PropertyType, PropertyStatus, ListingType } from '../types';

// Property location schema
export const propertyLocationSchema = z.object({
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  country: z.string().min(1, 'Country is required'),
  postalCode: z.string().min(1, 'Postal code is required'),
  landmark: z.string().optional(),
  coordinates: z.object({
    latitude: z.number(),
    longitude: z.number(),
  }).optional(),
});

// Property image schema
export const propertyImageSchema = z.object({
  id: z.string().uuid().optional(),
  url: z.string().url('Invalid image URL'),
  caption: z.string().optional(),
  isPrimary: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
});

// Property document schema
export const propertyDocumentSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(1, 'Document title is required'),
  url: z.string().url('Invalid document URL'),
  type: z.string().min(1, 'Document type is required'),
  uploadedAt: z.date().optional(),
});

// Property listing schema
export const propertyListingSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(3, 'Title must be at least 3 characters').max(100, 'Title must be at most 100 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  propertyType: z.nativeEnum(PropertyType),
  listingType: z.nativeEnum(ListingType),
  status: z.nativeEnum(PropertyStatus).optional().default(PropertyStatus.DRAFT),
  location: propertyLocationSchema,
  price: z.number().min(1, 'Price must be greater than 0'),
  securityDeposit: z.number().min(0, 'Security deposit cannot be negative'),
  maintenanceFee: z.number().min(0, 'Maintenance fee cannot be negative').optional(),
  area: z.number().min(1, 'Area must be greater than 0'),
  bedrooms: z.number().int().min(0, 'Bedrooms cannot be negative'),
  bathrooms: z.number().min(0, 'Bathrooms cannot be negative'),
  furnishingStatus: z.enum(['unfurnished', 'semi-furnished', 'fully-furnished']),
  availableFrom: z.date(),
  minLeaseDuration: z.number().int().min(1, 'Minimum lease duration must be at least 1 month'),
  maxLeaseDuration: z.number().int().min(1, 'Maximum lease duration must be at least 1 month').optional(),
  amenities: z.array(z.string()),
  images: z.array(propertyImageSchema).min(1, 'At least one image is required'),
  documents: z.array(propertyDocumentSchema).optional(),
  rules: z.array(z.string()).optional(),
  features: z.array(z.string()).optional(),
  landlordId: z.string().uuid(),
  isPromoted: z.boolean().default(false),
  promotionExpiresAt: z.date().optional(),
  virtualTourUrl: z.string().url('Invalid virtual tour URL').optional(),
  floorPlanUrl: z.string().url('Invalid floor plan URL').optional(),
}).refine(
  data => !data.maxLeaseDuration || data.maxLeaseDuration >= data.minLeaseDuration,
  {
    message: 'Maximum lease duration must be greater than or equal to minimum lease duration',
    path: ['maxLeaseDuration'],
  }
);

// Property search filters schema
export const propertySearchFiltersSchema = z.object({
  location: z.string().optional(),
  propertyType: z.array(z.nativeEnum(PropertyType)).optional(),
  listingType: z.array(z.nativeEnum(ListingType)).optional(),
  priceRange: z.object({
    min: z.number().optional(),
    max: z.number().optional(),
  }).optional(),
  bedrooms: z.number().int().min(0).optional(),
  bathrooms: z.number().min(0).optional(),
  furnishingStatus: z.array(z.enum(['unfurnished', 'semi-furnished', 'fully-furnished'])).optional(),
  amenities: z.array(z.string()).optional(),
  availableFrom: z.date().optional(),
  minArea: z.number().min(0).optional(),
  maxArea: z.number().min(0).optional(),
  sortBy: z.enum(['price_asc', 'price_desc', 'date_newest', 'date_oldest']).optional(),
  page: z.number().int().min(1).optional().default(1),
  limit: z.number().int().min(1).max(100).optional().default(20),
}).refine(
  data => !data.priceRange?.min || !data.priceRange?.max || data.priceRange.min <= data.priceRange.max,
  {
    message: 'Minimum price must be less than or equal to maximum price',
    path: ['priceRange.min'],
  }
).refine(
  data => !data.minArea || !data.maxArea || data.minArea <= data.maxArea,
  {
    message: 'Minimum area must be less than or equal to maximum area',
    path: ['minArea'],
  }
);
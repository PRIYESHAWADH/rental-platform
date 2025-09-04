/**
 * Property-related types for the rental platform
 */

export enum PropertyType {
  APARTMENT = 'apartment',
  HOUSE = 'house',
  VILLA = 'villa',
  PG = 'pg', // Paying Guest
  STUDIO = 'studio',
  PENTHOUSE = 'penthouse',
  BUNGALOW = 'bungalow',
  FARMHOUSE = 'farmhouse',
  COMMERCIAL = 'commercial'
}

export enum PropertyStatus {
  DRAFT = 'draft',
  PENDING_APPROVAL = 'pending_approval',
  ACTIVE = 'active',
  RENTED = 'rented',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended'
}

export enum ListingType {
  ENTIRE_PLACE = 'entire_place',
  PRIVATE_ROOM = 'private_room',
  SHARED_ROOM = 'shared_room'
}

export interface PropertyAmenity {
  id: string;
  name: string;
  category: string;
  icon?: string;
}

export interface PropertyLocation {
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  landmark?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface PropertyImage {
  id: string;
  url: string;
  caption?: string;
  isPrimary: boolean;
  order: number;
}

export interface PropertyDocument {
  id: string;
  title: string;
  url: string;
  type: string;
  uploadedAt: Date;
}

export interface PropertyListing {
  id: string;
  title: string;
  description: string;
  propertyType: PropertyType;
  listingType: ListingType;
  status: PropertyStatus;
  location: PropertyLocation;
  price: number;
  securityDeposit: number;
  maintenanceFee?: number;
  area: number; // in sq. ft.
  bedrooms: number;
  bathrooms: number;
  furnishingStatus: 'unfurnished' | 'semi-furnished' | 'fully-furnished';
  availableFrom: Date;
  minLeaseDuration: number; // in months
  maxLeaseDuration?: number; // in months
  amenities: string[]; // IDs of amenities
  images: PropertyImage[];
  documents?: PropertyDocument[];
  rules?: string[];
  features?: string[];
  landlordId: string;
  isPromoted: boolean;
  promotionExpiresAt?: Date;
  virtualTourUrl?: string;
  floorPlanUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PropertySearchFilters {
  location?: string;
  propertyType?: PropertyType[];
  listingType?: ListingType[];
  priceRange?: {
    min?: number;
    max?: number;
  };
  bedrooms?: number;
  bathrooms?: number;
  furnishingStatus?: ('unfurnished' | 'semi-furnished' | 'fully-furnished')[];
  amenities?: string[];
  availableFrom?: Date;
  minArea?: number;
  maxArea?: number;
  sortBy?: 'price_asc' | 'price_desc' | 'date_newest' | 'date_oldest';
  page?: number;
  limit?: number;
}

export interface PropertySearchResult {
  items: PropertyListing[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
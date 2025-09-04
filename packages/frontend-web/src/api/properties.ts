import client from './client';
import type { Property, PropertyFilters } from '../types';

// Types for API responses
interface PropertyResponse {
  property: Property;
}

interface PropertiesResponse {
  properties: Property[];
  total: number;
  page: number;
  limit: number;
}

// Get all properties with optional filters
export const getProperties = async (filters?: PropertyFilters) => {
  const queryParams = new URLSearchParams();
  
  if (filters) {
    if (filters.query) queryParams.append('query', filters.query);
    if (filters.propertyType && filters.propertyType !== 'All Types') {
      queryParams.append('propertyType', filters.propertyType);
    }
    if (filters.minPrice) queryParams.append('minPrice', filters.minPrice.toString());
    if (filters.maxPrice) queryParams.append('maxPrice', filters.maxPrice.toString());
    if (filters.bedrooms && filters.bedrooms !== 'Any') {
      queryParams.append('bedrooms', filters.bedrooms.toString());
    }
    if (filters.bathrooms && filters.bathrooms !== 'Any') {
      queryParams.append('bathrooms', filters.bathrooms.toString());
    }
    if (filters.location) queryParams.append('location', filters.location);
  }
  
  const url = `/properties?${queryParams.toString()}`;
  return client.get<PropertiesResponse>(url);
};

// Get a single property by ID
export const getPropertyById = async (id: string) => {
  return client.get<PropertyResponse>(`/properties/${id}`);
};

// Get properties for the current user (as landlord)
export const getMyProperties = async () => {
  return client.get<PropertiesResponse>('/properties/my-properties');
};

// Create a new property listing
export const createProperty = async (propertyData: Omit<Property, 'id'>) => {
  return client.post<PropertyResponse>('/properties', propertyData);
};

// Update an existing property
export const updateProperty = async (id: string, propertyData: Partial<Property>) => {
  return client.put<PropertyResponse>(`/properties/${id}`, propertyData);
};

// Delete a property
export const deleteProperty = async (id: string) => {
  return client.del(`/properties/${id}`);
};

// Upload property images
export const uploadPropertyImages = async (id: string, formData: FormData) => {
  return client.post<{imageUrls: string[]}>(`/properties/${id}/images`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// Get favorite properties for the current user
export const getFavoriteProperties = async () => {
  return client.get<PropertiesResponse>('/properties/favorites');
};

// Add a property to favorites
export const addToFavorites = async (propertyId: string) => {
  return client.post(`/properties/favorites/${propertyId}`);
};

// Remove a property from favorites
export const removeFromFavorites = async (propertyId: string) => {
  return client.del(`/properties/favorites/${propertyId}`);
};
import { create } from 'zustand'
import * as propertiesApi from '../api/properties'
import type { Property } from '../types'

interface PropertiesState {
  properties: Property[]
  favorites: string[]
  isLoading: boolean
  loading: boolean
  error: string | null
  
  // Actions
  fetchProperties: (filters?: PropertyFilters) => Promise<void>
  fetchPropertyById: (id: string) => Promise<Property | undefined>
  createProperty: (propertyData: FormData | Omit<Property, 'id'>) => Promise<Property | undefined>
  updateProperty: (id: string, propertyData: FormData | Partial<Property>) => Promise<Property | undefined>
  fetchUserProperties: () => Promise<void>
  toggleFavorite: (id: string) => void
  clearError: () => void
}

export interface PropertyFilters {
  query?: string
  propertyType?: string
  minPrice?: number
  maxPrice?: number
  bedrooms?: number | string
  bathrooms?: number | string
  location?: string
}

// Fallback mock data in case API fails
const FALLBACK_PROPERTIES: Property[] = [
  {
    id: '1',
    title: 'Modern Downtown Apartment',
    description: 'A beautiful modern apartment in the heart of downtown with stunning city views. This recently renovated unit features hardwood floors, stainless steel appliances, and an open floor plan perfect for entertaining.',
    location: 'Downtown, City Center',
    address: '123 Main Street',
    city: 'Downtown',
    state: 'NY',
    country: 'USA',
    price: 1200,
    bedrooms: 2,
    bathrooms: 1,
    size: 850,
    imageUrl: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8YXBhcnRtZW50fGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60',
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8YXBhcnRtZW50fGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YXBhcnRtZW50JTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8YXBhcnRtZW50JTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60'
    ],
    propertyType: 'Apartment',
    amenities: ['WiFi', 'Air Conditioning', 'Washer/Dryer', 'Gym', 'Parking'],
    rating: 4.8,
    reviewCount: 24,
    host: {
      id: 'host1',
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah@example.com',
      role: 'landlord',
      avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
      createdAt: '2023-01-01T00:00:00Z',
      updatedAt: '2023-01-01T00:00:00Z'
    },
    availableFrom: '2023-08-01',
    availableTo: '2024-07-31',
    createdAt: '2023-06-15T10:30:00Z',
    updatedAt: '2023-07-01T14:20:00Z'
  },
  {
    id: '2',
    title: 'Cozy Suburban House',
    description: 'Spacious family home in a quiet suburban neighborhood. Features a large backyard, updated kitchen, and plenty of natural light throughout. Close to schools, parks, and shopping centers.',
    location: 'Pleasant Valley, Suburbia',
    address: '456 Oak Street',
    city: 'Pleasant Valley',
    state: 'CA',
    country: 'USA',
    price: 1800,
    bedrooms: 3,
    bathrooms: 2,
    size: 1500,
    imageUrl: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8aG91c2V8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
    images: [
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8aG91c2V8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8aG91c2V8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTF8fGhvdXNlJTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60'
    ],
    propertyType: 'House',
    amenities: ['WiFi', 'Air Conditioning', 'Washer/Dryer', 'Backyard', 'Garage', 'Fireplace'],
    rating: 4.5,
    reviewCount: 18,
    host: {
      id: 'host2',
      firstName: 'Michael',
      lastName: 'Brown',
      email: 'michael@example.com',
      role: 'landlord',
      avatar: 'https://randomuser.me/api/portraits/men/22.jpg',
      createdAt: '2023-01-01T00:00:00Z',
      updatedAt: '2023-01-01T00:00:00Z'
    },
    availableFrom: '2023-09-01',
    availableTo: '2024-08-31',
    createdAt: '2023-06-20T09:15:00Z',
    updatedAt: '2023-07-05T11:45:00Z'
  },
  {
    id: '3',
    title: 'Luxury Penthouse Suite',
    description: 'Exclusive penthouse with panoramic city views. Features high-end finishes, custom cabinetry, and a private terrace. Includes access to building amenities like a rooftop pool and fitness center.',
    location: 'Uptown, Luxury District',
    address: '789 Park Avenue',
    city: 'Uptown',
    state: 'NY',
    country: 'USA',
    price: 3500,
    bedrooms: 2,
    bathrooms: 2,
    size: 1200,
    imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YXBhcnRtZW50JTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YXBhcnRtZW50JTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8YXBhcnRtZW50JTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fGFwYXJ0bWVudCUyMGludGVyaW9yfGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60'
    ],
    propertyType: 'Penthouse',
    amenities: ['WiFi', 'Air Conditioning', 'Washer/Dryer', 'Private Terrace', 'Rooftop Pool', 'Fitness Center', 'Concierge'],
    rating: 4.9,
    reviewCount: 31,
    host: {
      id: 'host3',
      firstName: 'David',
      lastName: 'Wilson',
      email: 'david@example.com',
      role: 'landlord',
      avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
      createdAt: '2023-01-01T00:00:00Z',
      updatedAt: '2023-01-01T00:00:00Z'
    },
    availableFrom: '2023-10-01',
    availableTo: '2024-09-30',
    createdAt: '2023-06-25T11:20:00Z',
    updatedAt: '2023-07-10T16:30:00Z'
  },
  {
    id: '4',
    title: 'Charming Studio Loft',
    description: 'Cozy studio loft with high ceilings and exposed brick walls. Perfect for a single professional or couple. Includes a small balcony and modern appliances.',
    location: 'Arts District, Downtown',
    address: '321 Creative Lane',
    city: 'Arts District',
    state: 'CA',
    country: 'USA',
    price: 950,
    bedrooms: 0,
    bathrooms: 1,
    size: 600,
    imageUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8YXBhcnRtZW50JTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
    images: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8YXBhcnRtZW50JTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YXBhcnRtZW50JTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fGFwYXJ0bWVudCUyMGludGVyaW9yfGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60'
    ],
    propertyType: 'Studio',
    amenities: ['WiFi', 'Air Conditioning', 'Mini Kitchen', 'Balcony', 'Modern Appliances'],
    rating: 4.3,
    reviewCount: 15,
    host: {
      id: 'host4',
      firstName: 'Emily',
      lastName: 'Davis',
      email: 'emily@example.com',
      role: 'landlord',
      avatar: 'https://randomuser.me/api/portraits/women/28.jpg',
      createdAt: '2023-01-01T00:00:00Z',
      updatedAt: '2023-01-01T00:00:00Z'
    },
    availableFrom: '2023-08-01',
    availableTo: '2024-07-31',
    createdAt: '2023-06-30T14:45:00Z',
    updatedAt: '2023-07-15T09:15:00Z'
  },
  {
    id: '5',
    title: 'Family Townhouse',
    description: 'Spacious 3-bedroom townhouse in a family-friendly neighborhood. Features a finished basement, attached garage, and a small yard. Close to parks and schools.',
    location: 'Family Heights, Suburbia',
    address: '654 Family Circle',
    city: 'Family Heights',
    state: 'TX',
    country: 'USA',
    price: 2200,
    bedrooms: 3,
    bathrooms: 2.5,
    size: 1800,
    imageUrl: 'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTF8fGhvdXNlJTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
    images: [
      'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTF8fGhvdXNlJTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8aG91c2UlMjBpbnRlcmlvcnxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8aG91c2V8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60'
    ],
    propertyType: 'Townhouse',
    amenities: ['WiFi', 'Air Conditioning', 'Washer/Dryer', 'Finished Basement', 'Attached Garage', 'Yard', 'Storage'],
    rating: 4.6,
    reviewCount: 22,
    host: {
      id: 'host5',
      firstName: 'Robert',
      lastName: 'Taylor',
      email: 'robert@example.com',
      role: 'landlord',
      avatar: 'https://randomuser.me/api/portraits/men/67.jpg',
      createdAt: '2023-01-01T00:00:00Z',
      updatedAt: '2023-01-01T00:00:00Z'
    },
    availableFrom: '2023-09-15',
    availableTo: '2024-09-14',
    createdAt: '2023-07-05T08:30:00Z',
    updatedAt: '2023-07-20T12:45:00Z'
  },
  {
    id: '6',
    title: 'Beachfront Condo',
    description: 'Beautiful beachfront condo with ocean views. Features a private balcony, updated kitchen, and access to beach amenities. Perfect for vacation rentals or year-round living.',
    location: 'Beachside, Coastal City',
    address: '987 Ocean Drive',
    city: 'Beachside',
    state: 'FL',
    country: 'USA',
    price: 2800,
    bedrooms: 2,
    bathrooms: 2,
    size: 1100,
    imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YXBhcnRtZW50JTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8YXBhcnRtZW50JTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8YXBhcnRtZW50JTIwaW50ZXJpb3J8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fGFwYXJ0bWVudCUyMGludGVyaW9yfGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60'
    ],
    propertyType: 'Condo',
    amenities: ['WiFi', 'Air Conditioning', 'Private Balcony', 'Beach Access', 'Pool', 'Fitness Center', 'Parking'],
    rating: 4.7,
    reviewCount: 19,
    host: {
      id: 'host6',
      firstName: 'Jennifer',
      lastName: 'Adams',
      email: 'jennifer@example.com',
      role: 'landlord',
      avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
      createdAt: '2023-01-01T00:00:00Z',
      updatedAt: '2023-01-01T00:00:00Z'
    },
    availableFrom: '2023-08-15',
    availableTo: '2024-08-14',
    createdAt: '2023-06-18T10:30:00Z',
    updatedAt: '2023-07-12T14:45:00Z'
  }
]

export const usePropertiesStore = create<PropertiesState>((set, get) => ({
  properties: [],
  favorites: [],
  isLoading: false,
  loading: false,
  error: null,
  
  fetchProperties: async (filters) => {
    set({ isLoading: true, loading: true, error: null })
    
    try {
      const response = await propertiesApi.getProperties(filters)
      set({ properties: response.properties, isLoading: false, loading: false })
    } catch (error) {
      console.error('Error fetching properties:', error)
      set({ 
        // Fallback to mock data if API fails
        properties: FALLBACK_PROPERTIES,
        error: error instanceof Error ? error.message : 'Failed to fetch properties', 
        isLoading: false, loading: false 
      })
    }
  },
  
  fetchPropertyById: async (id) => {
    set({ isLoading: true, loading: true, error: null })
    
    try {
      const response = await propertiesApi.getPropertyById(id)
      set({ isLoading: false, loading: false })
      return response.property
    } catch (error) {
      console.error('Error fetching property details:', error)
      
      // Fallback to mock data if API fails
      const property = FALLBACK_PROPERTIES.find(p => p.id === id)
      
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch property details', 
        isLoading: false, loading: false 
      })
      
      return property
    }
  },
  
  createProperty: async (propertyData) => {
    set({ isLoading: true, loading: true, error: null })
    
    try {
      let dataToSend = propertyData;
      
      // If FormData, convert to Property object
      if (propertyData instanceof FormData) {
        const formDataObj: any = {};
        propertyData.forEach((value, key) => {
          formDataObj[key] = value;
        });
        
        // Convert string values to appropriate types
        dataToSend = {
          title: formDataObj.title as string,
          description: formDataObj.description as string,
          price: parseFloat(formDataObj.price) || 0,
          bedrooms: parseInt(formDataObj.bedrooms) || 0,
          bathrooms: parseFloat(formDataObj.bathrooms) || 0,
          propertyType: formDataObj.propertyType as string,
          location: `${formDataObj.city}, ${formDataObj.state}`,
          address: formDataObj.address as string,
          city: formDataObj.city as string,
          state: formDataObj.state as string,
          country: formDataObj.country as string,
          size: parseInt(formDataObj.size) || 0,
          amenities: formDataObj.amenities ? formDataObj.amenities.split(',') : [],
          images: [],
          availableFrom: formDataObj.availableFrom as string,
          availableTo: formDataObj.availableTo as string,
          host: {} as any, // This will be set by the backend
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        } as Omit<Property, 'id'>;
      }
      
      const response = await propertiesApi.createProperty(dataToSend as Omit<Property, 'id'>)
      set({ isLoading: false, loading: false })
      return response.property
    } catch (error) {
      console.error('Error creating property:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create property', 
        isLoading: false, loading: false 
      })
      return undefined
    }
  },
  
  updateProperty: async (id, propertyData) => {
    set({ isLoading: true, loading: true, error: null })
    
    try {
      let dataToSend = propertyData;
      
      // If FormData, convert to Property object
      if (propertyData instanceof FormData) {
        const formDataObj: any = {};
        propertyData.forEach((value, key) => {
          formDataObj[key] = key === 'imagesToDelete' ? value : value;
        });
        
        // Convert string values to appropriate types
        dataToSend = {
          title: formDataObj.title as string,
          description: formDataObj.description as string,
          price: parseFloat(formDataObj.price) || 0,
          bedrooms: parseInt(formDataObj.bedrooms) || 0,
          bathrooms: parseFloat(formDataObj.bathrooms) || 0,
          propertyType: formDataObj.propertyType as string,
          location: `${formDataObj.city}, ${formDataObj.state}`,
          address: formDataObj.address as string,
          city: formDataObj.city as string,
          state: formDataObj.state as string,
          country: formDataObj.country as string,
          size: parseInt(formDataObj.size) || 0,
          amenities: formDataObj.amenities ? formDataObj.amenities.split(',') : [],
          availableFrom: formDataObj.availableFrom as string,
          availableTo: formDataObj.availableTo as string,
        } as Partial<Property>;
      }
      
      const response = await propertiesApi.updateProperty(id, dataToSend as Partial<Property>)
      set({ isLoading: false, loading: false })
      return response.property
    } catch (error) {
      console.error('Error updating property:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update property', 
        isLoading: false, loading: false 
      })
      return undefined
    }
  },
  
  toggleFavorite: async (id) => {
    const { favorites } = get()
    const isFavorite = favorites.includes(id)
    
    // Optimistically update UI
    if (isFavorite) {
      set({ favorites: favorites.filter(favId => favId !== id) })
    } else {
      set({ favorites: [...favorites, id] })
    }
    
    try {
      if (isFavorite) {
        await propertiesApi.removeFromFavorites(id)
      } else {
        await propertiesApi.addToFavorites(id)
      }
    } catch (error) {
      // Revert on error
      if (isFavorite) {
        set({ favorites: [...favorites] })
      } else {
        set({ favorites: favorites.filter(favId => favId !== id) })
      }
      
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update favorites', 
      })
    }
  },
  
  fetchUserProperties: async () => {
    set({ isLoading: true, error: null })
    
    try {
      const response = await propertiesApi.getMyProperties()
      set({ properties: response.properties, isLoading: false, loading: false })
    } catch (error) {
      console.error('Error fetching user properties:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch user properties', 
        isLoading: false, loading: false 
      })
    }
  },
  
  clearError: () => {
    set({ error: null })
  }
}))
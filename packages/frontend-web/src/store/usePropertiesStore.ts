import { create } from 'zustand'
import * as propertiesApi from '../api/properties'
import type { Property } from '../types'

interface PropertiesState {
  properties: Property[]
  favorites: string[]
  isLoading: boolean
  error: string | null
  
  // Actions
  fetchProperties: (filters?: PropertyFilters) => Promise<void>
  fetchPropertyById: (id: string) => Promise<Property | undefined>
  createProperty: (propertyData: Omit<Property, 'id'>) => Promise<Property | undefined>
  updateProperty: (id: string, propertyData: Partial<Property>) => Promise<Property | undefined>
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
      'https://images.unsplash.com/photo-1568605114967-8130f3a36994?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8aG91c2V8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8aG91c2UlMjBpbnRlcmlvcnxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=500&q=60',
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
    title: 'Luxury Beachfront Villa',
    description: 'Stunning beachfront villa with panoramic ocean views. This luxury property features high-end finishes, a private pool, and direct beach access. Perfect for those seeking a premium vacation rental or long-term luxury accommodation.',
    location: 'Oceanview Drive, Beachside',
    address: '789 Beach Road',
    city: 'Beachside',
    state: 'FL',
    country: 'USA',
    price: 3500,
    bedrooms: 4,
    bathrooms: 3,
    size: 2200,
    imageUrl: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8dmlsbGF8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8dmlsbGF8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OHx8bHV4dXJ5JTIwaG91c2V8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTJ8fGx1eHVyeSUyMGhvdXNlfGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60'
    ],
    propertyType: 'Villa',
    amenities: ['WiFi', 'Air Conditioning', 'Pool', 'Beach Access', 'Gourmet Kitchen', 'Hot Tub', 'Home Theater'],
    rating: 4.9,
    reviewCount: 32,
    host: {
      id: 'host3',
      firstName: 'Elizabeth',
      lastName: 'Taylor',
      email: 'elizabeth@example.com',
      role: 'landlord',
      avatar: 'https://randomuser.me/api/portraits/women/67.jpg',
      createdAt: '2023-01-01T00:00:00Z',
      updatedAt: '2023-01-01T00:00:00Z'
    },
    availableFrom: '2023-08-15',
    availableTo: '2024-08-14',
    createdAt: '2023-05-10T14:00:00Z',
    updatedAt: '2023-07-02T16:30:00Z'
  },
  {
    id: '4',
    title: 'Charming Studio in Arts District',
    description: 'Stylish studio apartment in the vibrant Arts District. This compact but well-designed space features modern amenities, artistic touches, and is within walking distance to galleries, cafes, and nightlife.',
    location: 'Arts District, Downtown',
    address: '321 Creative Lane',
    city: 'Arts District',
    state: 'CA',
    country: 'USA',
    price: 950,
    bedrooms: 0,
    bathrooms: 1,
    size: 550,
    imageUrl: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8c3R1ZGlvJTIwYXBhcnRtZW50fGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60',
    images: [
      'https://images.unsplash.com/photo-1554995207-c18c203602cb?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8c3R1ZGlvJTIwYXBhcnRtZW50fGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1626178793926-22b28830aa30?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8c3R1ZGlvJTIwYXBhcnRtZW50fGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60'
    ],
    propertyType: 'Studio',
    amenities: ['WiFi', 'Air Conditioning', 'Washer/Dryer', 'Gym Access', 'Rooftop Terrace'],
    rating: 4.6,
    reviewCount: 15,
    host: {
      id: 'host4',
      firstName: 'David',
      lastName: 'Wilson',
      email: 'david@example.com',
      role: 'landlord',
      avatar: 'https://randomuser.me/api/portraits/men/42.jpg',
      createdAt: '2023-01-01T00:00:00Z',
      updatedAt: '2023-01-01T00:00:00Z'
    },
    availableFrom: '2023-08-01',
    availableTo: '2024-07-31',
    createdAt: '2023-06-25T11:20:00Z',
    updatedAt: '2023-07-10T09:15:00Z'
  },
  {
    id: '5',
    title: 'Rustic Mountain Cabin',
    description: 'Cozy cabin retreat surrounded by nature. This authentic wood cabin features a stone fireplace, wraparound porch, and stunning mountain views. Perfect for a peaceful getaway or outdoor adventure base.',
    location: 'Pine Ridge, Mountain View',
    address: '654 Mountain Trail',
    city: 'Pine Ridge',
    state: 'CO',
    country: 'USA',
    price: 1400,
    bedrooms: 2,
    bathrooms: 1,
    size: 900,
    imageUrl: 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8Y2FiaW58ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
    images: [
      'https://images.unsplash.com/photo-1587061949409-02df41d5e562?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8Y2FiaW58ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1542718610-a1d656d1884c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8Y2FiaW4lMjBpbnRlcmlvcnxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1586375300773-8384e3e4916f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8Y2FiaW4lMjBpbnRlcmlvcnxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=500&q=60'
    ],
    propertyType: 'Cabin',
    amenities: ['WiFi', 'Fireplace', 'Hiking Trails', 'BBQ Grill', 'Mountain Views', 'Parking'],
    rating: 4.7,
    reviewCount: 21,
    host: {
      id: 'host5',
      firstName: 'Robert',
      lastName: 'Miller',
      email: 'robert@example.com',
      role: 'landlord',
      avatar: 'https://randomuser.me/api/portraits/men/55.jpg',
      createdAt: '2023-01-01T00:00:00Z',
      updatedAt: '2023-01-01T00:00:00Z'
    },
    availableFrom: '2023-09-01',
    availableTo: '2024-06-30',
    createdAt: '2023-06-05T16:45:00Z',
    updatedAt: '2023-07-08T13:20:00Z'
  },
  {
    id: '6',
    title: 'Urban Loft with City Views',
    description: 'Contemporary loft apartment with floor-to-ceiling windows offering spectacular city views. This open-concept space features industrial design elements, high ceilings, and modern amenities in a prime downtown location.',
    location: 'Financial District, Downtown',
    address: '987 Business Blvd',
    city: 'Financial District',
    state: 'NY',
    country: 'USA',
    price: 1600,
    bedrooms: 1,
    bathrooms: 1,
    size: 800,
    imageUrl: 'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8bG9mdHxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=500&q=60',
    images: [
      'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NXx8bG9mdHxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1574362848149-11496d93a7c7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8bG9mdHxlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=500&q=60',
      'https://images.unsplash.com/photo-1560448204-61dc36dc98c8?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTd8fGxvZnR8ZW58MHx8MHx8fDA%3D&auto=format&fit=crop&w=500&q=60'
    ],
    propertyType: 'Loft',
    amenities: ['WiFi', 'Air Conditioning', 'Washer/Dryer', 'Gym', 'Concierge', 'Rooftop Access'],
    rating: 4.4,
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
  error: null,
  
  fetchProperties: async (filters) => {
    set({ isLoading: true, error: null })
    
    try {
      const response = await propertiesApi.getProperties(filters)
      set({ properties: response.properties, isLoading: false })
    } catch (error) {
      console.error('Error fetching properties:', error)
      set({ 
        // Fallback to mock data if API fails
        properties: FALLBACK_PROPERTIES,
        error: error instanceof Error ? error.message : 'Failed to fetch properties', 
        isLoading: false 
      })
    }
  },
  
  fetchPropertyById: async (id) => {
    set({ isLoading: true, error: null })
    
    try {
      const response = await propertiesApi.getPropertyById(id)
      set({ isLoading: false })
      return response.property
    } catch (error) {
      console.error('Error fetching property details:', error)
      
      // Fallback to mock data if API fails
      const property = FALLBACK_PROPERTIES.find(p => p.id === id)
      
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch property details', 
        isLoading: false 
      })
      
      return property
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
  
  createProperty: async (propertyData) => {
    set({ isLoading: true, error: null })
    
    try {
      const response = await propertiesApi.createProperty(propertyData)
      set({ isLoading: false })
      return response.property
    } catch (error) {
      console.error('Error creating property:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create property', 
        isLoading: false 
      })
      return undefined
    }
  },
  
  updateProperty: async (id, propertyData) => {
    set({ isLoading: true, error: null })
    
    try {
      const response = await propertiesApi.updateProperty(id, propertyData)
      set({ isLoading: false })
      return response.property
    } catch (error) {
      console.error('Error updating property:', error)
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update property', 
        isLoading: false 
      })
      return undefined
    }
  },
  
  clearError: () => {
    set({ error: null })
  }
}))
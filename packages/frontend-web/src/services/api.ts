import axios, { AxiosError } from 'axios'
import type { AxiosInstance, AxiosRequestConfig } from 'axios'
import { useAuthStore } from '../store/useAuthStore'

// Create a base API instance
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

const api: AxiosInstance = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds
})

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Handle authentication errors
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
      // Redirect to login page or show auth error
      window.location.href = '/login'
    }
    
    return Promise.reject(error)
  }
)

// Generic API request function with error handling
export const apiRequest = async <T>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
  url: string,
  data?: any,
  config?: AxiosRequestConfig
): Promise<T> => {
  try {
    const response = await api.request<T>({
      method,
      url,
      data,
      ...config,
    })
    
    return response.data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<{ message: string }>
      
      // Extract error message from response if available
      const errorMessage = axiosError.response?.data?.message || 
                          axiosError.message || 
                          'An unknown error occurred'
      
      throw new Error(errorMessage)
    }
    
    throw error
  }
}

// API service functions
export const AuthAPI = {
  login: async (email: string, password: string) => {
    return apiRequest('POST', '/auth/login', { email, password })
  },
  
  register: async (userData: any) => {
    return apiRequest('POST', '/auth/register', userData)
  },
  
  getCurrentUser: async () => {
    return apiRequest('GET', '/auth/me')
  },
  
  updateProfile: async (userData: any) => {
    return apiRequest('PUT', '/auth/profile', userData)
  },
  
  changePassword: async (passwords: { currentPassword: string; newPassword: string }) => {
    return apiRequest('POST', '/auth/change-password', passwords)
  },
}

export const PropertiesAPI = {
  getAll: async (params?: any) => {
    return apiRequest('GET', '/properties', undefined, { params })
  },
  
  getById: async (id: string) => {
    return apiRequest('GET', `/properties/${id}`)
  },
  
  create: async (propertyData: any) => {
    return apiRequest('POST', '/properties', propertyData)
  },
  
  update: async (id: string, propertyData: any) => {
    return apiRequest('PUT', `/properties/${id}`, propertyData)
  },
  
  delete: async (id: string) => {
    return apiRequest('DELETE', `/properties/${id}`)
  },
  
  getFavorites: async () => {
    return apiRequest('GET', '/properties/favorites')
  },
  
  toggleFavorite: async (id: string) => {
    return apiRequest('POST', `/properties/${id}/favorite`)
  },
}

export const BookingsAPI = {
  getAll: async (params?: any) => {
    return apiRequest('GET', '/bookings', undefined, { params })
  },
  
  getById: async (id: string) => {
    return apiRequest('GET', `/bookings/${id}`)
  },
  
  create: async (bookingData: any) => {
    return apiRequest('POST', '/bookings', bookingData)
  },
  
  update: async (id: string, bookingData: any) => {
    return apiRequest('PUT', `/bookings/${id}`, bookingData)
  },
  
  cancel: async (id: string, reason?: string) => {
    return apiRequest('POST', `/bookings/${id}/cancel`, { reason })
  },
}

export const PaymentsAPI = {
  getHistory: async (params?: any) => {
    return apiRequest('GET', '/payments', undefined, { params })
  },
  
  getById: async (id: string) => {
    return apiRequest('GET', `/payments/${id}`)
  },
  
  processPayment: async (paymentData: any) => {
    return apiRequest('POST', '/payments/process', paymentData)
  },
}

export const ReviewsAPI = {
  getForProperty: async (propertyId: string) => {
    return apiRequest('GET', `/properties/${propertyId}/reviews`)
  },
  
  create: async (propertyId: string, reviewData: any) => {
    return apiRequest('POST', `/properties/${propertyId}/reviews`, reviewData)
  },
  
  update: async (reviewId: string, reviewData: any) => {
    return apiRequest('PUT', `/reviews/${reviewId}`, reviewData)
  },
  
  delete: async (reviewId: string) => {
    return apiRequest('DELETE', `/reviews/${reviewId}`)
  },
}

export default {
  auth: AuthAPI,
  properties: PropertiesAPI,
  bookings: BookingsAPI,
  payments: PaymentsAPI,
  reviews: ReviewsAPI,
}
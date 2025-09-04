import { create } from 'zustand'
import * as usersApi from '../api/users'
import type { User } from '../types'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<void>
  register: (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'> & { password: string }) => Promise<void>
  logout: () => void
  clearError: () => void
}



export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  
  login: async (email, password) => {
    set({ isLoading: true, error: null })
    
    try {
      const response = await usersApi.login({ email, password })
      set({ 
        user: response.user, 
        token: response.token, 
        isAuthenticated: true, 
        isLoading: false 
      })
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'An unknown error occurred', 
        isLoading: false,
        isAuthenticated: false
      })
    }
  },
  
        register: async (userData) => {
        set({ isLoading: true, error: null })
        
        try {
          const userDataWithRole = {
            ...userData,
            role: 'tenant' as const // Default role
          }
          const response = await usersApi.register(userDataWithRole)
          set({ 
            user: response.user, 
            token: response.token, 
            isAuthenticated: true, 
            isLoading: false 
          })
        } catch (error) {
          set({ 
            error: error instanceof Error ? error.message : 'An unknown error occurred', 
            isLoading: false 
          })
          throw error
        }
      },
  
  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null, isAuthenticated: false })
  },
  
  clearError: () => set({ error: null })
}))
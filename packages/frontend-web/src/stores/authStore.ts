import { create } from 'zustand';

import type { User } from '../types';
import { usersApi } from '../api';

type AuthState = {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: Partial<User> & { password: string }) => Promise<void>;
  logout: () => void;
  updateProfile: (userData: Partial<User>) => Promise<void>;
  checkAuth: () => Promise<boolean>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
};

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  token: null,
  loading: false,
  error: null,
  isAuthenticated: false,
  
  login: async (email: string, password: string) => {
    try {
      set({ loading: true, error: null });
      const { user, token } = await usersApi.login({ email, password });
      set({ user, token, isAuthenticated: true, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Login failed', 
        loading: false,
        isAuthenticated: false
      });
    }
  },
  
  register: async (userData) => {
    try {
      set({ loading: true, error: null });
      const userDataWithRole = {
        firstName: userData.firstName!,
        lastName: userData.lastName!,
        email: userData.email!,
        password: userData.password,
        role: 'tenant' as const
      };
      const { user, token } = await usersApi.register(userDataWithRole);
      set({ user, token, isAuthenticated: true, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Registration failed', 
        loading: false,
        isAuthenticated: false
      });
    }
  },
  
  logout: () => {
    set({ user: null, token: null, isAuthenticated: false });
  },
  
  updateProfile: async (userData) => {
    try {
      set({ loading: true, error: null });
      const updatedUser = await usersApi.updateProfile(userData);
      set({ user: updatedUser.user, loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update profile', 
        loading: false 
      });
    }
  },
  
  checkAuth: async () => {
    const { token } = get();
    if (!token) {
      set({ isAuthenticated: false });
      return false;
    }
    
    try {
      set({ loading: true, error: null });
      const user = await usersApi.getCurrentUser();
      set({ user: user.user, isAuthenticated: true, loading: false });
      return true;
    } catch (error) {
      set({ 
        user: null, 
        token: null, 
        isAuthenticated: false, 
        error: error instanceof Error ? error.message : 'Authentication failed',
        loading: false 
      });
      return false;
    }
  },
  
  forgotPassword: async (email: string) => {
    try {
      set({ loading: true, error: null });
      await usersApi.requestPasswordReset(email);
      set({ loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to request password reset', 
        loading: false 
      });
    }
  },
  
  resetPassword: async (token: string, password: string) => {
    try {
      set({ loading: true, error: null });
      await usersApi.resetPassword({ token, password });
      set({ loading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to reset password', 
        loading: false 
      });
    }
  }
}))
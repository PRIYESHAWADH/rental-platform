import client from './client';

// Types for users
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'tenant' | 'landlord' | 'admin';
  avatar?: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

interface AuthResponse {
  user: User;
  token: string;
}

interface UserResponse {
  user: User;
}

// Register a new user
export const register = async (userData: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: 'tenant' | 'landlord';
}) => {
  return client.post<AuthResponse>('/auth/register', userData);
};

// Login user
export const login = async (credentials: { email: string; password: string }) => {
  return client.post<AuthResponse>('/auth/login', credentials);
};

// Get current user profile
export const getCurrentUser = async () => {
  return client.get<UserResponse>('/users/me');
};

// Update user profile
export const updateProfile = async (userData: Partial<User>) => {
  return client.put<UserResponse>('/users/me', userData);
};

// Change password
export const changePassword = async (passwordData: {
  currentPassword: string;
  newPassword: string;
}) => {
  return client.post<{ message: string }>('/users/change-password', passwordData);
};

// Upload avatar
export const uploadAvatar = async (formData: FormData) => {
  return client.post<{ avatarUrl: string }>('/users/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// Request password reset
export const requestPasswordReset = async (email: string) => {
  return client.post<{ message: string }>('/auth/forgot-password', { email });
};

// Reset password with token
export const resetPassword = async (resetData: {
  token: string;
  password: string;
}) => {
  return client.post<{ message: string }>('/auth/reset-password', resetData);
};
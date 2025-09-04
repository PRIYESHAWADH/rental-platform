import { createClient } from '@supabase/supabase-js';

// Get environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Create a single supabase client for interacting with your database
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Supabase Auth Service
 * Provides methods for authentication operations
 */
export const supabaseAuth = {
  /**
   * Sign up a new user
   */
  signUp: async (email: string, password: string) => {
    return await supabase.auth.signUp({
      email,
      password,
    });
  },

  /**
   * Sign in a user
   */
  signIn: async (email: string, password: string) => {
    return await supabase.auth.signInWithPassword({
      email,
      password,
    });
  },

  /**
   * Sign out the current user
   */
  signOut: async () => {
    return await supabase.auth.signOut();
  },

  /**
   * Get the current user session
   */
  getSession: async () => {
    return await supabase.auth.getSession();
  },

  /**
   * Get the current user
   */
  getUser: async () => {
    const { data } = await supabase.auth.getUser();
    return data.user;
  },

  /**
   * Reset password
   */
  resetPassword: async (email: string) => {
    return await supabase.auth.resetPasswordForEmail(email);
  },

  /**
   * Update user password
   */
  updatePassword: async (password: string) => {
    return await supabase.auth.updateUser({
      password,
    });
  },
};

/**
 * Supabase Storage Service
 * Provides methods for storage operations
 */
export const supabaseStorage = {
  /**
   * Upload a file to storage
   */
  uploadFile: async (bucket: string, path: string, file: File) => {
    return await supabase.storage.from(bucket).upload(path, file);
  },

  /**
   * Get a public URL for a file
   */
  getPublicUrl: (bucket: string, path: string) => {
    return supabase.storage.from(bucket).getPublicUrl(path);
  },

  /**
   * Delete a file from storage
   */
  deleteFile: async (bucket: string, path: string) => {
    return await supabase.storage.from(bucket).remove([path]);
  },

  /**
   * List files in a bucket
   */
  listFiles: async (bucket: string, path: string) => {
    return await supabase.storage.from(bucket).list(path);
  },
};
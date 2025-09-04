import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useAuthStore } from '../../store/useAuthStore';

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * A provider component that initializes authentication state and provides
 * authentication context to the application.
 */
const AuthProvider = ({ children }: AuthProviderProps) => {
  const { isAuthenticated } = useAuthStore();

  // Log authentication status on mount and when it changes
  useEffect(() => {
    console.log('Authentication status:', isAuthenticated ? 'Authenticated' : 'Not authenticated');
  }, [isAuthenticated]);

  return <>{children}</>;
};

export default AuthProvider;
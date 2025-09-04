import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuthStore } from '../../store/useAuthStore';

interface ProtectedRouteProps {
  redirectPath?: string;
}

/**
 * A wrapper component that protects routes requiring authentication.
 * Redirects to login page if user is not authenticated.
 */
const ProtectedRoute = ({ redirectPath = '/login' }: ProtectedRouteProps) => {
  const { isAuthenticated, isLoading } = useAuthStore();
  const location = useLocation();


  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-32 w-32 animate-spin rounded-full border-b-2 border-t-2 border-primary-600"></div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to={redirectPath} state={{ from: location }} replace />;
  }

  // Render child routes if authenticated
  return <Outlet />;
};

export default ProtectedRoute;
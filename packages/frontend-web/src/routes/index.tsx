import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { lazy, Suspense } from 'react';

// Layouts
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';

// Pages with eager loading
import HomePage from '../pages/HomePage';
import SearchPage from '../pages/SearchPage';
import PropertyPage from '../pages/PropertyPage';
import DashboardPage from '../pages/DashboardPage';
import NotFoundPage from '../pages/NotFoundPage';

// Pages with lazy loading
const LoginPage = lazy(() => import('../pages/LoginPage'));
const RegisterPage = lazy(() => import('../pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('../pages/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('../pages/ResetPasswordPage'));
const ProfileEditPage = lazy(() => import('../pages/ProfileEditPage'));
const PropertyCreatePage = lazy(() => import('../pages/PropertyCreatePage'));
const PropertyEditPage = lazy(() => import('../pages/PropertyEditPage'));
const BookingPage = lazy(() => import('../pages/BookingPage'));

// Loading fallback
const LoadingFallback = () => (
  <div className="flex h-screen items-center justify-center">
    <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600"></div>
  </div>
);

// Router configuration
const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    errorElement: <NotFoundPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'properties/:id', element: <PropertyPage /> },
      {
        path: 'bookings/:id',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <BookingPage />
          </Suspense>
        ),
      },
    ],
  },
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      {
        path: 'login',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <LoginPage />
          </Suspense>
        ),
      },
      {
        path: 'register',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <RegisterPage />
          </Suspense>
        ),
      },
      {
        path: 'forgot-password',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <ForgotPasswordPage />
          </Suspense>
        ),
      },
      {
        path: 'reset-password',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <ResetPasswordPage />
          </Suspense>
        ),
      },
    ],
  },
  {
    path: '/',
    element: <DashboardLayout />,
    children: [
      { path: 'dashboard', element: <DashboardPage /> },
      {
        path: 'profile/edit',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <ProfileEditPage />
          </Suspense>
        ),
      },
      {
        path: 'properties/new',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <PropertyCreatePage />
          </Suspense>
        ),
      },
      {
        path: 'properties/:id/edit',
        element: (
          <Suspense fallback={<LoadingFallback />}>
            <PropertyEditPage />
          </Suspense>
        ),
      },
    ],
  },
]);

const Routes = () => {
  return <RouterProvider router={router} />;
};

export default Routes;
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../store/useAuthStore';
import LogoutButton from '../auth/LogoutButton';
import LanguageSwitcher from './LanguageSwitcher';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const { isAuthenticated, user } = useAuthStore();
  const { t } = useTranslation('common');

  return (
    <header className="bg-white shadow dark:bg-secondary-900">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2">
          <span className="text-xl font-bold text-primary-600">{t('brand')}</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden space-x-8 md:flex">
          <Link to="/" className="text-secondary-600 hover:text-primary-600 dark:text-secondary-300 dark:hover:text-primary-500">
            {t('nav.home')}
          </Link>
          <Link to="/search" className="text-secondary-600 hover:text-primary-600 dark:text-secondary-300 dark:hover:text-primary-500">
            {t('nav.search')}
          </Link>
          <Link to="/dashboard" className="text-secondary-600 hover:text-primary-600 dark:text-secondary-300 dark:hover:text-primary-500">
            {t('nav.dashboard')}
          </Link>
        </nav>
        
        {/* Language Switcher - Desktop */}
        <div className="hidden md:block md:mr-4">
          <LanguageSwitcher />
        </div>

        {/* User Menu */}
        <div className="hidden md:block">
          <div className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center space-x-2 rounded-md px-3 py-2 text-secondary-600 hover:bg-secondary-100 dark:text-secondary-300 dark:hover:bg-secondary-800"
            >
              <span>{t('nav.account')}</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 dark:bg-secondary-800">
                {isAuthenticated ? (
                  <>
                    <div className="border-b border-gray-200 px-4 py-2">
                      <p className="text-sm font-medium text-gray-900">{user?.firstName} {user?.lastName}</p>
                      <p className="truncate text-xs text-gray-500">{user?.email}</p>
                    </div>
                    <Link
                      to="/dashboard"
                      className="block px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-100 dark:text-secondary-300 dark:hover:bg-secondary-700"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      {t('nav.dashboard')}
                    </Link>
                    <Link
                      to="/dashboard/profile"
                      className="block px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-100 dark:text-secondary-300 dark:hover:bg-secondary-700"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      {t('nav.profile')}
                    </Link>
                    <div className="border-t border-gray-200 px-4 py-2">
                      <LogoutButton className="w-full justify-center rounded-md bg-red-50 px-2 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100" />
                    </div>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="block px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-100 dark:text-secondary-300 dark:hover:bg-secondary-700"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      {t('auth.signIn')}
                    </Link>
                    <Link
                      to="/register"
                      className="block px-4 py-2 text-sm text-secondary-700 hover:bg-secondary-100 dark:text-secondary-300 dark:hover:bg-secondary-700"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      {t('auth.signUp')}
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile menu button */}
        <div className="flex md:hidden">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="inline-flex items-center justify-center rounded-md p-2 text-secondary-400 hover:bg-secondary-100 hover:text-secondary-500 dark:text-secondary-400 dark:hover:bg-secondary-800 dark:hover:text-secondary-300"
          >
            <span className="sr-only">{t('nav.openMenu')}</span>
            <svg
              className={`h-6 w-6 ${isMenuOpen ? 'hidden' : 'block'}`}
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
            <svg
              className={`h-6 w-6 ${isMenuOpen ? 'block' : 'hidden'}`}
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden">
          <div className="space-y-1 px-2 pb-3 pt-2">
            <Link
              to="/"
              className="block rounded-md px-3 py-2 text-base font-medium text-secondary-700 hover:bg-secondary-100 dark:text-secondary-300 dark:hover:bg-secondary-800"
            >
              {t('nav.home')}
            </Link>
            <Link
              to="/search"
              className="block rounded-md px-3 py-2 text-base font-medium text-secondary-700 hover:bg-secondary-100 dark:text-secondary-300 dark:hover:bg-secondary-800"
            >
              {t('nav.search')}
            </Link>
            <Link
              to="/dashboard"
              className="block rounded-md px-3 py-2 text-base font-medium text-secondary-700 hover:bg-secondary-100 dark:text-secondary-300 dark:hover:bg-secondary-800"
            >
              {t('nav.dashboard')}
            </Link>
            
            {/* Language Switcher - Mobile */}
            <div className="py-2">
              <LanguageSwitcher />
            </div>
            {isAuthenticated ? (
              <>
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex items-center px-3 py-2">
                    <div className="flex-shrink-0">
                      <div className="h-10 w-10 rounded-full bg-primary-600 text-center text-lg font-medium text-white flex items-center justify-center">
                        {user?.firstName?.[0]}{user?.lastName?.[0]}
                      </div>
                    </div>
                    <div className="ml-3">
                      <div className="text-base font-medium text-secondary-800 dark:text-secondary-200">
                        {user?.firstName} {user?.lastName}
                      </div>
                      <div className="text-sm font-medium text-secondary-500 dark:text-secondary-400">
                        {user?.email}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 px-2">
                    <LogoutButton className="w-full" />
                  </div>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block rounded-md px-3 py-2 text-base font-medium text-secondary-700 hover:bg-secondary-100 dark:text-secondary-300 dark:hover:bg-secondary-800"
                >
                  {t('auth.signIn')}
                </Link>
                <Link
                  to="/register"
                  className="block rounded-md px-3 py-2 text-base font-medium text-secondary-700 hover:bg-secondary-100 dark:text-secondary-300 dark:hover:bg-secondary-800"
                >
                  {t('auth.signUp')}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
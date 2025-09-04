import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../store/useAuthStore';

interface LogoutButtonProps {
  className?: string;
}

/**
 * A button component that handles user logout functionality.
 */
const LogoutButton = ({ className = '' }: LogoutButtonProps) => {
  const navigate = useNavigate();
  const { logout } = useAuthStore();
  const { t } = useTranslation('common');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <button
      onClick={handleLogout}
      className={`rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 ${className}`}
    >
      {t('auth.signOut')}
    </button>
  );
};

export default LogoutButton;
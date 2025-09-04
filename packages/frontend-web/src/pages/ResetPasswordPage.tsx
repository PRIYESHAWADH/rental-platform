import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormInput } from '../components/forms';
import { useAuthStore } from '../stores';

// Form validation schema
const resetPasswordSchema = z
  .object({
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Confirm password is required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const navigate = useNavigate();
  const { loading, resetPassword } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data: ResetPasswordFormValues) => {
    if (!token) {
      setServerError('Invalid or missing reset token. Please request a new password reset link.');
      return;
    }

    setServerError(null);
    try {
      await resetPassword(token, data.password);
      setIsSubmitted(true);
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (error: any) {
      setServerError(error.message || 'Failed to reset password. Please try again.');
    }
  };

  if (!token) {
    return (
      <div className="text-center">
        <h2 className="mb-6 text-2xl font-bold text-gray-900">Invalid Reset Link</h2>
        <p className="mb-6 text-gray-600">
          The password reset link is invalid or has expired. Please request a new password reset link.
        </p>
        <Link to="/forgot-password" className="font-medium text-primary-600 hover:text-primary-500">
          Request new reset link
        </Link>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="text-center">
        <h2 className="mb-6 text-2xl font-bold text-gray-900">Password Reset Successful</h2>
        <p className="mb-6 text-gray-600">
          Your password has been successfully reset. You will be redirected to the login page in a few
          seconds.
        </p>
        <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
          Go to login
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-6 text-center text-2xl font-bold text-gray-900">Create new password</h2>
      <p className="mb-6 text-center text-gray-600">
        Please enter your new password below.
      </p>
      
      {serverError && (
        <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-700">
          {serverError}
        </div>
      )}
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <FormInput
          id="password"
          label="New Password"
          type="password"
          register={register}
          errors={errors}
        />
        
        <FormInput
          id="confirmPassword"
          label="Confirm New Password"
          type="password"
          register={register}
          errors={errors}
        />
        
        <div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full justify-center rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-70"
          >
            {loading ? 'Resetting password...' : 'Reset password'}
          </button>
        </div>
      </form>
      
      <div className="mt-6 text-center text-sm">
        <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
          Back to login
        </Link>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
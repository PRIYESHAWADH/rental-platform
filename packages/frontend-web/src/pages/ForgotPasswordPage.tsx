import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormInput } from '../components/forms';
import { useAuthStore } from '../stores';

// Form validation schema
const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

const ForgotPasswordPage = () => {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { loading, forgotPassword } = useAuthStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: ForgotPasswordFormValues) => {
    setServerError(null);
    try {
      await forgotPassword(data.email);
      setIsSubmitted(true);
    } catch (error: any) {
      setServerError(error.message || 'Failed to process your request. Please try again.');
    }
  };

  if (isSubmitted) {
    return (
      <div className="text-center">
        <h2 className="mb-6 text-2xl font-bold text-gray-900">Check your email</h2>
        <p className="mb-6 text-gray-600">
          We've sent a password reset link to your email address. Please check your inbox and follow the
          instructions to reset your password.
        </p>
        <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
          Return to login
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-6 text-center text-2xl font-bold text-gray-900">Reset your password</h2>
      <p className="mb-6 text-center text-gray-600">
        Enter your email address and we'll send you a link to reset your password.
      </p>
      
      {serverError && (
        <div className="mb-4 rounded-md bg-red-50 p-4 text-sm text-red-700">
          {serverError}
        </div>
      )}
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <FormInput
          id="email"
          label="Email Address"
          type="email"
          register={register}
          errors={errors}
        />
        
        <div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full justify-center rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-70"
          >
            {loading ? 'Sending...' : 'Send reset link'}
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

export default ForgotPasswordPage;
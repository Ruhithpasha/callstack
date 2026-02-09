import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Mail, CheckCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { useErrorHandler } from '../../hooks/useErrorHandler';
import { useLogger } from '../../hooks/useLogger';
import { Link } from 'react-router-dom';
import authService from '../../services/auth.service';

// Validation schema
const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

/**
 * ForgotPassword Component
 * Handles password reset request
 */
export default function ForgotPassword() {
  const { logAction, logError } = useLogger('ForgotPassword');
  const { handleApiError, handleSuccess } = useErrorHandler();
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      logAction('forgot_password_request', { email: data.email });

      const result = await authService.forgotPassword(data.email);

      if (result.success) {
        logAction('forgot_password_success', { email: data.email });
        setEmailSent(true);
        handleSuccess('Password reset link sent to your email!');
      } else {
        throw new Error(result.error?.message || 'Failed to send reset link');
      }
    } catch (error) {
      logError('Forgot password failed', error, { email: data.email });
      handleApiError(error, {
        context: { action: 'forgot_password', email: data.email },
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (emailSent) {
    return (
      <div className="space-y-6 text-center">
        <div className="flex justify-center">
          <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-success" />
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-2">Check your email</h2>
          <p className="text-muted-foreground">
            We've sent a password reset link to your email address.
            Please check your inbox and follow the instructions.
          </p>
        </div>
        <div className="pt-4">
          <Link to="/login">
            <Button variant="outline" className="w-full">
              Back to Login
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="text-center space-y-2">
        <div className="flex justify-center mb-4">
          <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
            <Mail className="w-6 h-6 text-primary" />
          </div>
        </div>
        <h2 className="text-2xl font-bold">Forgot Password?</h2>
        <p className="text-muted-foreground">
          Enter your email address and we'll send you a link to reset your password.
        </p>
      </div>

      {/* Email Field */}
      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium text-foreground">
          Email
        </label>
        <Input
          id="email"
          type="email"
          placeholder="you@example.com"
          {...register('email')}
          disabled={isLoading}
          className={errors.email ? 'border-destructive' : ''}
        />
        {errors.email && (
          <p className="text-sm text-destructive">{errors.email.message}</p>
        )}
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        variant="neon"
        className="w-full"
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Sending...
          </>
        ) : (
          'Send Reset Link'
        )}
      </Button>

      {/* Back to Login */}
      <div className="text-center">
        <Link
          to="/login"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          ← Back to Login
        </Link>
      </div>
    </form>
  );
}

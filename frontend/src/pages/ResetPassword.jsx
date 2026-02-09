import ForgotPassword from '../components/auth/ForgotPassword';
import { Link } from 'react-router-dom';
import ErrorBoundary from '../components/ErrorBoundary';

/**
 * ResetPassword Page
 * Public page for password reset
 */
export default function ResetPassword() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 grid-background">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center space-x-2 mb-4">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center animated-border">
              <span className="text-primary-foreground font-bold text-2xl">CS</span>
            </div>
          </Link>
        </div>

        {/* Reset Form Card */}
        <div className="cyber-card p-8 rounded-lg">
          <ErrorBoundary name="ForgotPassword">
            <ForgotPassword />
          </ErrorBoundary>
        </div>
      </div>
    </div>
  );
}

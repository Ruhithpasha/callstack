import SignupForm from '../components/auth/SignupForm';
import { Link } from 'react-router-dom';
import ErrorBoundary from '../components/ErrorBoundary';

/**
 * Signup Page
 * Public page for user registration
 */
export default function Signup() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 grid-background">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center space-x-2 mb-4">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center animated-border">
              <span className="text-primary-foreground font-bold text-2xl">CS</span>
            </div>
          </Link>
          <h1 className="text-3xl font-bold glow-text mb-2">Create Account</h1>
          <p className="text-muted-foreground">Start testing APIs with Call Stack</p>
        </div>

        {/* Signup Form Card */}
        <div className="cyber-card p-8 rounded-lg">
          <ErrorBoundary name="SignupForm">
            <SignupForm />
          </ErrorBoundary>
        </div>
      </div>
    </div>
  );
}

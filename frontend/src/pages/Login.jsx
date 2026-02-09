import LoginForm from '../components/auth/LoginForm';
import { Link } from 'react-router-dom';
import ErrorBoundary from '../components/ErrorBoundary';

/**
 * Login Page
 * Public page for user authentication
 */
export default function Login() {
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
          <h1 className="text-3xl font-bold glow-text mb-2">Welcome Back</h1>
          <p className="text-muted-foreground">Login to your Call Stack account</p>
        </div>

        {/* Login Form Card */}
        <div className="cyber-card p-8 rounded-lg">
          <ErrorBoundary name="LoginForm">
            <LoginForm />
          </ErrorBoundary>
        </div>
      </div>
    </div>
  );
}

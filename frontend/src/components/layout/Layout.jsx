import { Outlet, Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useLogger } from '../../hooks/useLogger';
import { useState } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import ErrorBoundary from '../ErrorBoundary';
import { Toaster } from 'sonner';

/**
 * Layout Component
 * Main application layout with header, sidebar, and content area
 * Includes auth protection and error boundary
 */
export default function Layout() {
  const { logDebug } = useLogger('Layout');
  const { isAuthenticated, loading } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center grid-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    logDebug('User not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  return (
    <ErrorBoundary name="MainLayout">
      <div className="min-h-screen bg-background grid-background">
        {/* Header */}
        <Header />

        {/* Main Content Area */}
        <div className="flex">
          {/* Sidebar */}
          <Sidebar 
            isOpen={sidebarOpen} 
            onToggle={() => setSidebarOpen(!sidebarOpen)} 
          />

          {/* Content */}
          <main className="flex-1 overflow-auto">
            <div className="container mx-auto p-6">
              <ErrorBoundary name="PageContent">
                <Outlet />
              </ErrorBoundary>
            </div>
          </main>
        </div>

        {/* Toast Notifications */}
        <Toaster 
          position="top-right"
          toastOptions={{
            className: 'cyber-card',
            style: {
              background: 'hsl(var(--card))',
              color: 'hsl(var(--foreground))',
              border: '1px solid hsl(var(--border))',
            },
          }}
        />
      </div>
    </ErrorBoundary>
  );
}

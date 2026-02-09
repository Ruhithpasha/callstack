import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useLogger } from '../../hooks/useLogger';
import { Menu, X, User, LogOut, Settings } from 'lucide-react';
import { useState } from 'react';

/**
 * Header Component
 * Top navigation bar with logo, nav links, and user menu
 */
export default function Header() {
  const { logAction } = useLogger('Header');
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Collections', path: '/collections' },
    { name: 'History', path: '/history' },
    { name: 'Reports', path: '/reports' },
  ];

  const handleLogout = () => {
    logAction('logout');
    logout();
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container flex h-16 items-center px-4">
        {/* Logo */}
        <Link 
          to="/dashboard" 
          className="flex items-center space-x-2 mr-8"
          onClick={() => logAction('navigate_home')}
        >
          <div className="w-8 h-8 rounded bg-gradient-to-br from-primary to-accent flex items-center justify-center animated-border">
            <span className="text-primary-foreground font-bold text-lg">CS</span>
          </div>
          <span className="font-bold text-xl glow-text hidden sm:inline-block">
            Call Stack
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6 flex-1">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => logAction('navigate', { to: link.path })}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                isActive(link.path)
                  ? 'text-primary glow-text'
                  : 'text-muted-foreground'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* User Menu */}
        <div className="flex items-center space-x-4 ml-auto">
          {/* User Avatar & Dropdown */}
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center space-x-2 p-2 rounded-md hover:bg-accent transition-colors glow-border"
            >
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center border border-primary/50">
                <User className="w-4 h-4 text-primary" />
              </div>
              <span className="hidden sm:inline-block text-sm font-medium">
                {user?.name || 'User'}
              </span>
            </button>

            {/* Dropdown Menu */}
            {userMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setUserMenuOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-48 cyber-card rounded-md shadow-lg z-50">
                  <div className="py-1">
                    <Link
                      to="/profile"
                      onClick={() => {
                        setUserMenuOpen(false);
                        logAction('navigate', { to: '/profile' });
                      }}
                      className="flex items-center px-4 py-2 text-sm text-foreground hover:bg-accent transition-colors"
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Profile Settings
                    </Link>
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        handleLogout();
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Logout
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-md hover:bg-accent transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border">
          <nav className="container px-4 py-4 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => {
                  setMobileMenuOpen(false);
                  logAction('navigate', { to: link.path });
                }}
                className={`block px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? 'bg-primary/20 text-primary glow-text'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

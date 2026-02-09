import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import authService from '../services/auth.service';
import logger from '../lib/logger';

/**
 * Authentication store
 * Manages user authentication state with localStorage persistence
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,

      /**
       * Set user and token (internal method)
       * @param {Object} user - User object
       * @param {string} token - JWT token
       */
      setAuth: (user, token) =>
        set({
          user,
          token,
          isAuthenticated: true,
        }),

      /**
       * Login user with email and password
       * @param {string} email - User email
       * @param {string} password - User password
       * @returns {Promise<{success: boolean, error?: Object}>}
       */
      login: async (email, password) => {
        try {
          set({ loading: true });
          logger.info('Attempting login', { email });

          const response = await authService.login({ email, password });

          if (response.success && response.data) {
            const { user, token } = response.data;
            set({
              user,
              token,
              isAuthenticated: true,
              loading: false,
            });
            logger.info('Login successful', { userId: user._id });
            return { success: true };
          } else {
            set({ loading: false });
            return { success: false, error: { message: 'Login failed' } };
          }
        } catch (error) {
          set({ loading: false });
          logger.error('Login failed', error);
          return { success: false, error };
        }
      },

      /**
       * Signup new user
       * @param {string} name - User name
       * @param {string} email - User email
       * @param {string} password - User password
       * @returns {Promise<{success: boolean, error?: Object}>}
       */
      signup: async (name, email, password) => {
        try {
          set({ loading: true });
          logger.info('Attempting signup', { email, name });

          const response = await authService.signup({ name, email, password });

          if (response.success && response.data) {
            const { user, token } = response.data;
            set({
              user,
              token,
              isAuthenticated: true,
              loading: false,
            });
            logger.info('Signup successful', { userId: user._id });
            return { success: true };
          } else {
            set({ loading: false });
            return { success: false, error: { message: 'Signup failed' } };
          }
        } catch (error) {
          set({ loading: false });
          logger.error('Signup failed', error);
          return { success: false, error };
        }
      },

      /**
       * Update user profile
       * @param {Object} userData - Updated user data
       */
      setUser: (userData) =>
        set((state) => ({
          user: { ...state.user, ...userData },
        })),

      /**
       * Logout user and clear credentials
       */
      logout: () => {
        logger.info('User logged out');
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: 'auth-storage', // localStorage key
    }
  )
);


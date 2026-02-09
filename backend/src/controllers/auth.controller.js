import { authService } from '../services/auth.service.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Auth Controller
 * Handles authentication-related requests
 */
export const authController = {
  /**
   * Register a new user
   * @route POST /api/v1/auth/signup
   */
  async signup(req, res, next) {
    try {
      const { name, email, password } = req.body;

      // Validate input
      if (!name || !email || !password) {
        throw ApiError.badRequest('Name, email, and password are required');
      }

      // Create user
      const result = await authService.signup({ name, email, password });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Login user
   * @route POST /api/v1/auth/login
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // Validate input
      if (!email || !password) {
        throw ApiError.badRequest('Email and password are required');
      }

      // Authenticate user
      const result = await authService.login({ email, password });

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Request password reset
   * @route POST /api/v1/auth/forgot-password
   */
  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;

      // Validate input
      if (!email) {
        throw ApiError.badRequest('Email is required');
      }

      await authService.forgotPassword(email);

      res.status(200).json({
        success: true,
        message: 'Password reset link sent to your email',
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Reset password with token
   * @route POST /api/v1/auth/reset-password
   */
  async resetPassword(req, res, next) {
    try {
      const { token, newPassword } = req.body;

      // Validate input
      if (!token || !newPassword) {
        throw ApiError.badRequest('Token and new password are required');
      }

      await authService.resetPassword({ token, newPassword });

      res.status(200).json({
        success: true,
        message: 'Password reset successful',
      });
    } catch (error) {
      next(error);
    }
  },
};

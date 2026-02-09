import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/environment.js';
import { ApiError } from '../utils/ApiError.js';
import User from '../models/User.model.js';

/**
 * Auth Service
 * Handles authentication business logic with MongoDB
 */
export const authService = {
  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Promise<{user, token}>}
   */
  async signup({ name, email, password }) {
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw ApiError.conflict('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN }
    );

    // Return user without password
    const userObject = user.toObject();
    delete userObject.password;

    return {
      user: userObject,
      token,
    };
  },

  /**
   * Login user
   * @param {Object} credentials - Login credentials
   * @returns {Promise<{user, token}>}
   */
  async login({ email, password }) {
    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN }
    );

    // Return user without password
    const userObject = user.toObject();
    delete userObject.password;

    return {
      user: userObject,
      token,
    };
  },

  /**
   * Request password reset
   * @param {string} email - User email
   * @returns {Promise<void>}
   */
  async forgotPassword(email) {
    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if user exists or not
      return;
    }

    // TODO: Generate reset token and send email
    // For now, just log it
    console.log(`Password reset requested for: ${email}`);
  },

  /**
   * Reset password with token
   * @param {Object} data - Reset data
   * @returns {Promise<void>}
   */
  async resetPassword({ token, newPassword }) {
    // TODO: Verify token and update password
    // For now, just throw not implemented
    throw ApiError.notImplemented('Password reset not yet implemented');
  },
};


import api from './api';

/**
 * Authentication service
 * Handles user signup, login, password reset
 */
const authService = {
  /**
   * Register a new user
   * @param {Object} data - User registration data
   * @param {string} data.email - User email
   * @param {string} data.password - User password
   * @param {string} data.name - User name
   * @returns {Promise<{user, token}>}
   */
  async signup(data) {
    return api.post('/auth/signup', data);
  },

  /**
   * Login user
   * @param {Object} credentials - Login credentials
   * @param {string} credentials.email - User email
   * @param {string} credentials.password - User password
   * @returns {Promise<{user, token}>}
   */
  async login(credentials) {
    return api.post('/auth/login', credentials);
  },

  /**
   * Request password reset
   * @param {string} email - User email
   * @returns {Promise<{message}>}
   */
  async forgotPassword(email) {
    return api.post('/auth/forgot-password', { email });
  },

  /**
   * Reset password with token
   * @param {Object} data - Reset data
   * @param {string} data.token - Reset token from email
   * @param {string} data.newPassword - New password
   * @returns {Promise<{message}>}
   */
  async resetPassword(data) {
    return api.post('/auth/reset-password', data);
  },
};

export default authService;

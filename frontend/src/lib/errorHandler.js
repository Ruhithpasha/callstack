import logger from './logger';

/**
 * Custom Error Classes
 */

/**
 * API Error - for backend API errors
 */
export class ApiError extends Error {
  constructor(message, statusCode = 500, data = null) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.data = data;
    this.timestamp = new Date().toISOString();
  }
}

/**
 * Validation Error - for form/input validation errors
 */
export class ValidationError extends Error {
  constructor(message, fields = {}) {
    super(message);
    this.name = 'ValidationError';
    this.fields = fields;
    this.timestamp = new Date().toISOString();
  }
}

/**
 * Network Error - for network/connectivity errors
 */
export class NetworkError extends Error {
  constructor(message, originalError = null) {
    super(message);
    this.name = 'NetworkError';
    this.originalError = originalError;
    this.timestamp = new Date().toISOString();
  }
}

/**
 * Parse error from API response
 * @param {Object} error - Axios error object
 * @returns {ApiError} Parsed API error
 */
export function parseApiError(error) {
  logger.debug('Parsing API error', { error });

  // Network error (no response)
  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return new NetworkError('Request timeout. Please try again.', error);
    }
    if (error.message === 'Network Error') {
      return new NetworkError(
        'Unable to connect to server. Please check your internet connection.',
        error
      );
    }
    return new NetworkError('Network error occurred. Please try again.', error);
  }

  // API error (with response)
  const { status, data } = error.response;
  const message = data?.message || data?.error || 'An error occurred';

  // Handle specific status codes
  switch (status) {
    case 400:
      return new ValidationError(message, data?.fields || {});
    case 401:
      return new ApiError('Unauthorized. Please login again.', status, data);
    case 403:
      return new ApiError('Access forbidden.', status, data);
    case 404:
      return new ApiError('Resource not found.', status, data);
    case 409:
      return new ApiError(message, status, data);
    case 422:
      return new ValidationError(message, data?.fields || {});
    case 429:
      return new ApiError('Too many requests. Please try again later.', status, data);
    case 500:
      return new ApiError('Server error. Please try again later.', status, data);
    case 503:
      return new ApiError('Service unavailable. Please try again later.', status, data);
    default:
      return new ApiError(message, status, data);
  }
}

/**
 * Get user-friendly error message
 * @param {Error} error - Error object
 * @returns {string} User-friendly message
 */
export function getUserFriendlyMessage(error) {
  if (error instanceof ValidationError) {
    return error.message;
  }

  if (error instanceof NetworkError) {
    return error.message;
  }

  if (error instanceof ApiError) {
    return error.message;
  }

  // Generic error
  return 'An unexpected error occurred. Please try again.';
}

/**
 * Log error with context
 * @param {Error} error - Error object
 * @param {Object} context - Additional context
 */
export function logError(error, context = {}) {
  const errorContext = {
    ...context,
    errorType: error.name,
    timestamp: error.timestamp || new Date().toISOString(),
  };

  if (error instanceof ApiError) {
    errorContext.statusCode = error.statusCode;
    errorContext.data = error.data;
  }

  if (error instanceof ValidationError) {
    errorContext.fields = error.fields;
  }

  if (error instanceof NetworkError) {
    errorContext.originalError = error.originalError?.message;
  }

  logger.error(error.message, error, errorContext);
}

/**
 * Handle error and return formatted response
 * @param {Error} error - Error object
 * @param {Object} context - Additional context
 * @returns {Object} Formatted error response
 */
export function handleError(error, context = {}) {
  logError(error, context);

  return {
    success: false,
    error: {
      message: getUserFriendlyMessage(error),
      type: error.name,
      ...(error instanceof ValidationError && { fields: error.fields }),
      ...(error instanceof ApiError && { statusCode: error.statusCode }),
    },
  };
}

/**
 * Create error handler for async functions
 * @param {Function} fn - Async function to wrap
 * @param {Object} context - Error context
 * @returns {Function} Wrapped function
 */
export function withErrorHandler(fn, context = {}) {
  return async (...args) => {
    try {
      return await fn(...args);
    } catch (error) {
      const parsedError = error.response ? parseApiError(error) : error;
      return handleError(parsedError, context);
    }
  };
}

/**
 * Assert condition and throw error if false
 * @param {boolean} condition - Condition to check
 * @param {string} message - Error message
 * @throws {Error} If condition is false
 */
export function assert(condition, message) {
  if (!condition) {
    const error = new Error(message);
    logger.error('Assertion failed', error, { condition, message });
    throw error;
  }
}

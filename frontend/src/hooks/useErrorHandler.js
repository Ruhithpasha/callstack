import { useCallback } from 'react';
import { toast } from 'sonner';
import { parseApiError, getUserFriendlyMessage, logError } from '../lib/errorHandler';
import logger from '../lib/logger';

/**
 * Custom hook for consistent error handling across components
 * Provides methods to handle different types of errors with toast notifications
 * 
 * @returns {Object} Error handling methods
 */
export function useErrorHandler() {
  /**
   * Handle generic error
   * @param {Error} error - Error object
   * @param {Object} options - Options for error handling
   */
  const handleError = useCallback((error, options = {}) => {
    const {
      context = {},
      showToast = true,
      toastDuration = 5000,
      logLevel = 'error',
    } = options;

    // Log the error
    logError(error, context);

    // Show toast notification
    if (showToast) {
      const message = getUserFriendlyMessage(error);
      toast.error(message, {
        duration: toastDuration,
        className: 'status-error',
      });
    }

    return {
      success: false,
      error: {
        message: getUserFriendlyMessage(error),
        type: error.name,
      },
    };
  }, []);

  /**
   * Handle API error (from axios)
   * @param {Error} error - Axios error object
   * @param {Object} options - Options for error handling
   */
  const handleApiError = useCallback((error, options = {}) => {
    const parsedError = parseApiError(error);
    return handleError(parsedError, options);
  }, [handleError]);

  /**
   * Handle validation error
   * @param {string} message - Error message
   * @param {Object} fields - Field errors
   * @param {Object} options - Options for error handling
   */
  const handleValidationError = useCallback((message, fields = {}, options = {}) => {
    const error = new Error(message);
    error.name = 'ValidationError';
    error.fields = fields;

    logger.warn('Validation error', { message, fields });

    if (options.showToast !== false) {
      toast.error(message, {
        duration: options.toastDuration || 5000,
        className: 'status-error',
      });
    }

    return {
      success: false,
      error: {
        message,
        type: 'ValidationError',
        fields,
      },
    };
  }, []);

  /**
   * Handle network error
   * @param {Error} error - Network error
   * @param {Object} options - Options for error handling
   */
  const handleNetworkError = useCallback((error, options = {}) => {
    logger.error('Network error', error, { context: options.context });

    const message = 'Network error. Please check your connection and try again.';

    if (options.showToast !== false) {
      toast.error(message, {
        duration: options.toastDuration || 5000,
        className: 'status-error',
      });
    }

    return {
      success: false,
      error: {
        message,
        type: 'NetworkError',
      },
    };
  }, []);

  /**
   * Handle success with toast
   * @param {string} message - Success message
   * @param {Object} options - Options
   */
  const handleSuccess = useCallback((message, options = {}) => {
    logger.info('Success', { message });

    if (options.showToast !== false) {
      toast.success(message, {
        duration: options.toastDuration || 3000,
        className: 'status-success',
      });
    }

    return {
      success: true,
      message,
    };
  }, []);

  /**
   * Handle warning with toast
   * @param {string} message - Warning message
   * @param {Object} options - Options
   */
  const handleWarning = useCallback((message, options = {}) => {
    logger.warn('Warning', { message });

    if (options.showToast !== false) {
      toast.warning(message, {
        duration: options.toastDuration || 4000,
        className: 'status-warning',
      });
    }

    return {
      success: true,
      warning: message,
    };
  }, []);

  /**
   * Wrap async function with error handling
   * @param {Function} fn - Async function to wrap
   * @param {Object} options - Error handling options
   * @returns {Function} Wrapped function
   */
  const withErrorHandling = useCallback((fn, options = {}) => {
    return async (...args) => {
      try {
        const result = await fn(...args);
        return result;
      } catch (error) {
        if (error.response) {
          return handleApiError(error, options);
        }
        return handleError(error, options);
      }
    };
  }, [handleApiError, handleError]);

  return {
    handleError,
    handleApiError,
    handleValidationError,
    handleNetworkError,
    handleSuccess,
    handleWarning,
    withErrorHandling,
  };
}

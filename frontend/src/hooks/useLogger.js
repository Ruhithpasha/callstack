import { useCallback, useEffect, useRef } from 'react';
import logger from '../lib/logger';

/**
 * Custom hook for component-level logging
 * Automatically tracks component lifecycle and provides logging methods
 * 
 * @param {string} componentName - Name of the component
 * @returns {Object} Logging methods
 */
export function useLogger(componentName) {
  const mountTimeRef = useRef(null);
  const renderCountRef = useRef(0);

  // Track component mount
  useEffect(() => {
    mountTimeRef.current = performance.now();
    logger.debug(`Component mounted: ${componentName}`);

    return () => {
      const mountDuration = performance.now() - mountTimeRef.current;
      logger.debug(`Component unmounted: ${componentName}`, {
        mountDuration: `${Math.round(mountDuration)}ms`,
        renderCount: renderCountRef.current,
      });
    };
  }, [componentName]);

  // Track renders
  useEffect(() => {
    renderCountRef.current += 1;
    if (renderCountRef.current > 1) {
      logger.debug(`Component re-rendered: ${componentName}`, {
        renderCount: renderCountRef.current,
      });
    }
  });

  /**
   * Log user action
   * @param {string} action - Action name
   * @param {Object} data - Action data
   */
  const logAction = useCallback((action, data = {}) => {
    logger.action(`${componentName}: ${action}`, {
      component: componentName,
      ...data,
    });
  }, [componentName]);

  /**
   * Log info message
   * @param {string} message - Log message
   * @param {Object} context - Additional context
   */
  const logInfo = useCallback((message, context = {}) => {
    logger.info(`[${componentName}] ${message}`, {
      component: componentName,
      ...context,
    });
  }, [componentName]);

  /**
   * Log debug message
   * @param {string} message - Log message
   * @param {Object} context - Additional context
   */
  const logDebug = useCallback((message, context = {}) => {
    logger.debug(`[${componentName}] ${message}`, {
      component: componentName,
      ...context,
    });
  }, [componentName]);

  /**
   * Log warning message
   * @param {string} message - Log message
   * @param {Object} context - Additional context
   */
  const logWarn = useCallback((message, context = {}) => {
    logger.warn(`[${componentName}] ${message}`, {
      component: componentName,
      ...context,
    });
  }, [componentName]);

  /**
   * Log error message
   * @param {string} message - Log message
   * @param {Error} error - Error object
   * @param {Object} context - Additional context
   */
  const logError = useCallback((message, error = null, context = {}) => {
    logger.error(`[${componentName}] ${message}`, error, {
      component: componentName,
      ...context,
    });
  }, [componentName]);

  /**
   * Log performance metric
   * @param {string} metric - Metric name
   * @param {number} value - Metric value
   * @param {string} unit - Unit of measurement
   */
  const logPerformance = useCallback((metric, value, unit = 'ms') => {
    logger.performance(`${componentName}: ${metric}`, value, unit);
  }, [componentName]);

  /**
   * Measure function execution time
   * @param {string} operationName - Name of the operation
   * @param {Function} fn - Function to measure
   * @returns {Function} Wrapped function
   */
  const measurePerformance = useCallback((operationName, fn) => {
    return async (...args) => {
      const startTime = performance.now();
      try {
        const result = await fn(...args);
        const duration = performance.now() - startTime;
        logPerformance(operationName, Math.round(duration));
        return result;
      } catch (error) {
        const duration = performance.now() - startTime;
        logError(`${operationName} failed`, error, {
          duration: `${Math.round(duration)}ms`,
        });
        throw error;
      }
    };
  }, [componentName, logPerformance, logError]);

  return {
    logAction,
    logInfo,
    logDebug,
    logWarn,
    logError,
    logPerformance,
    measurePerformance,
  };
}

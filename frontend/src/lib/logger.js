/**
 * Logging Service
 * Provides centralized logging with different log levels
 * Environment-aware: verbose in development, minimal in production
 */

const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
};

class Logger {
  constructor() {
    this.level = import.meta.env.DEV ? LOG_LEVELS.DEBUG : LOG_LEVELS.INFO;
    this.enabled = true;
  }

  /**
   * Format log message with timestamp and context
   * @private
   */
  _formatMessage(level, message, context = {}) {
    const timestamp = new Date().toISOString();
    const levelName = Object.keys(LOG_LEVELS).find(
      (key) => LOG_LEVELS[key] === level
    );

    return {
      timestamp,
      level: levelName,
      message,
      context,
    };
  }

  /**
   * Output log to console with appropriate styling
   * @private
   */
  _output(level, formattedMessage) {
    if (!this.enabled || level < this.level) return;

    const { timestamp, level: levelName, message, context } = formattedMessage;
    const hasContext = Object.keys(context).length > 0;

    // Cyberpunk-themed console colors
    const styles = {
      DEBUG: 'color: #00d9ff; font-weight: bold',
      INFO: 'color: #00ffaa; font-weight: bold',
      WARN: 'color: #ffcc00; font-weight: bold',
      ERROR: 'color: #ff0066; font-weight: bold',
    };

    const timeStyle = 'color: #888; font-size: 0.9em';
    const messageStyle = 'color: #fff';

    console.log(
      `%c[${timestamp}] %c${levelName}%c ${message}`,
      timeStyle,
      styles[levelName],
      messageStyle
    );

    if (hasContext) {
      console.log('%cContext:', 'color: #00d9ff; font-weight: bold', context);
    }
  }

  /**
   * Log debug message (development only)
   * @param {string} message - Log message
   * @param {Object} context - Additional context
   */
  debug(message, context = {}) {
    const formatted = this._formatMessage(LOG_LEVELS.DEBUG, message, context);
    this._output(LOG_LEVELS.DEBUG, formatted);
  }

  /**
   * Log info message
   * @param {string} message - Log message
   * @param {Object} context - Additional context
   */
  info(message, context = {}) {
    const formatted = this._formatMessage(LOG_LEVELS.INFO, message, context);
    this._output(LOG_LEVELS.INFO, formatted);
  }

  /**
   * Log warning message
   * @param {string} message - Log message
   * @param {Object} context - Additional context
   */
  warn(message, context = {}) {
    const formatted = this._formatMessage(LOG_LEVELS.WARN, message, context);
    this._output(LOG_LEVELS.WARN, formatted);
  }

  /**
   * Log error message
   * @param {string} message - Log message
   * @param {Error} error - Error object
   * @param {Object} context - Additional context
   */
  error(message, error = null, context = {}) {
    const errorContext = {
      ...context,
      ...(error && {
        errorName: error.name,
        errorMessage: error.message,
        errorStack: error.stack,
      }),
    };

    const formatted = this._formatMessage(LOG_LEVELS.ERROR, message, errorContext);
    this._output(LOG_LEVELS.ERROR, formatted);

    // In production, you might want to send errors to a tracking service
    if (!import.meta.env.DEV && error) {
      // TODO: Send to error tracking service (e.g., Sentry)
      // this._sendToErrorTracking(formatted);
    }
  }

  /**
   * Log user action for analytics
   * @param {string} action - Action name
   * @param {Object} data - Action data
   */
  action(action, data = {}) {
    this.info(`User Action: ${action}`, data);
    
    // In production, send to analytics service
    if (!import.meta.env.DEV) {
      // TODO: Send to analytics service
      // this._sendToAnalytics(action, data);
    }
  }

  /**
   * Log performance metric
   * @param {string} metric - Metric name
   * @param {number} value - Metric value
   * @param {string} unit - Unit of measurement
   */
  performance(metric, value, unit = 'ms') {
    this.debug(`Performance: ${metric}`, { value, unit });
  }

  /**
   * Disable logging
   */
  disable() {
    this.enabled = false;
  }

  /**
   * Enable logging
   */
  enable() {
    this.enabled = true;
  }

  /**
   * Set log level
   * @param {string} level - Log level (DEBUG, INFO, WARN, ERROR)
   */
  setLevel(level) {
    if (LOG_LEVELS[level] !== undefined) {
      this.level = LOG_LEVELS[level];
    }
  }
}

// Export singleton instance
const logger = new Logger();

export default logger;
export { LOG_LEVELS };

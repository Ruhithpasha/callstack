import axios from 'axios';

/**
 * Build URL with query parameters
 * @param {string} url - Base URL
 * @param {Array} params - Array of {key, value, enabled} objects
 * @returns {string} URL with query parameters
 */
function buildUrlWithParams(url, params = []) {
  if (!params || params.length === 0) return url;

  const enabledParams = params.filter((p) => p.enabled !== false && p.key && p.value);
  if (enabledParams.length === 0) return url;

  const queryString = enabledParams
    .map((p) => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`)
    .join('&');

  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}${queryString}`;
}

/**
 * Build headers with authentication
 * @param {Array} headers - Array of {key, value, enabled} objects
 * @param {Object} auth - Authentication configuration
 * @returns {Object} Headers object
 */
function buildHeaders(headers = [], auth = {}) {
  const headersObj = {};

  // Add custom headers
  headers
    .filter((h) => h.enabled !== false && h.key && h.value)
    .forEach((h) => {
      headersObj[h.key] = h.value;
    });

  // Add authentication headers
  if (auth && auth.type) {
    switch (auth.type) {
      case 'bearer':
        if (auth.token) {
          headersObj['Authorization'] = `Bearer ${auth.token}`;
        }
        break;
      case 'api-key':
        if (auth.apiKey && auth.apiKey.key && auth.apiKey.value) {
          if (auth.apiKey.addTo === 'header') {
            headersObj[auth.apiKey.key] = auth.apiKey.value;
          }
        }
        break;
      case 'basic':
        if (auth.basic && auth.basic.username && auth.basic.password) {
          const credentials = btoa(`${auth.basic.username}:${auth.basic.password}`);
          headersObj['Authorization'] = `Basic ${credentials}`;
        }
        break;
      default:
        break;
    }
  }

  return headersObj;
}

/**
 * Execute HTTP request from browser
 * This is the core client-side execution engine
 * 
 * @param {Object} requestConfig - Request configuration
 * @param {string} requestConfig.method - HTTP method
 * @param {string} requestConfig.url - Request URL
 * @param {Array} requestConfig.params - Query parameters
 * @param {Array} requestConfig.headers - Request headers
 * @param {Object} requestConfig.body - Request body
 * @param {Object} requestConfig.auth - Authentication config
 * @returns {Promise<Object>} Response object
 */
export async function executeRequest(requestConfig) {
  const { method, url, headers, body, auth, params } = requestConfig;

  // Build URL with query params
  const urlWithParams = buildUrlWithParams(url, params);

  // Build headers with auth
  const finalHeaders = buildHeaders(headers, auth);

  const startTime = performance.now();

  try {
    const response = await axios({
      method: method || 'GET',
      url: urlWithParams,
      headers: finalHeaders,
      data: body?.type !== 'none' ? body?.content : undefined,
      timeout: 30000,
      validateStatus: () => true, // Accept all status codes
    });

    const endTime = performance.now();
    const responseTime = Math.round(endTime - startTime);

    // Calculate response size
    const responseSize = new Blob([JSON.stringify(response.data)]).size;

    return {
      success: true,
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
      body: response.data,
      time: responseTime,
      size: responseSize,
    };
  } catch (error) {
    const endTime = performance.now();
    const responseTime = Math.round(endTime - startTime);

    return {
      success: false,
      error: error.message,
      time: responseTime,
      status: error.response?.status,
      statusText: error.response?.statusText,
      body: error.response?.data,
    };
  }
}

export { buildUrlWithParams, buildHeaders };

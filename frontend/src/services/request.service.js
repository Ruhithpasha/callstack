import api from './api';

/**
 * Request service
 * Handles CRUD operations for API requests
 */
const requestService = {
  /**
   * Get all requests (optionally filtered by collection)
   * @param {string} collectionId - Optional collection ID filter
   * @returns {Promise<Array>}
   */
  async getRequests(collectionId = null) {
    const params = collectionId ? { collectionId } : {};
    return api.get('/requests', { params });
  },

  /**
   * Get a specific request by ID
   * @param {string} id - Request ID
   * @returns {Promise<Object>}
   */
  async getRequest(id) {
    return api.get(`/requests/${id}`);
  },

  /**
   * Create a new request
   * @param {Object} data - Request data
   * @returns {Promise<Object>}
   */
  async createRequest(data) {
    return api.post('/requests', data);
  },

  /**
   * Update a request
   * @param {string} id - Request ID
   * @param {Object} data - Updated request data
   * @returns {Promise<Object>}
   */
  async updateRequest(id, data) {
    return api.put(`/requests/${id}`, data);
  },

  /**
   * Delete a request
   * @param {string} id - Request ID
   * @returns {Promise<Object>}
   */
  async deleteRequest(id) {
    return api.delete(`/requests/${id}`);
  },

  /**
   * Duplicate a request
   * @param {string} id - Request ID to duplicate
   * @returns {Promise<Object>}
   */
  async duplicateRequest(id) {
    return api.post(`/requests/${id}/duplicate`);
  },
};

export default requestService;

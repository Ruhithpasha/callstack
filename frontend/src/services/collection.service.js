import api from './api';

/**
 * Collection service
 * Handles CRUD operations for collections and folders
 */
const collectionService = {
  /**
   * Get all user collections
   * @returns {Promise<Array>}
   */
  async getCollections() {
    return api.get('/collections');
  },

  /**
   * Get a specific collection by ID
   * @param {string} id - Collection ID
   * @returns {Promise<Object>}
   */
  async getCollection(id) {
    return api.get(`/collections/${id}`);
  },

  /**
   * Create a new collection
   * @param {Object} data - Collection data
   * @param {string} data.name - Collection name
   * @param {string} data.description - Collection description
   * @returns {Promise<Object>}
   */
  async createCollection(data) {
    return api.post('/collections', data);
  },

  /**
   * Update a collection
   * @param {string} id - Collection ID
   * @param {Object} data - Updated collection data
   * @returns {Promise<Object>}
   */
  async updateCollection(id, data) {
    return api.put(`/collections/${id}`, data);
  },

  /**
   * Delete a collection
   * @param {string} id - Collection ID
   * @returns {Promise<Object>}
   */
  async deleteCollection(id) {
    return api.delete(`/collections/${id}`);
  },

  /**
   * Add a folder to a collection
   * @param {string} collectionId - Collection ID
   * @param {Object} folderData - Folder data
   * @param {string} folderData.name - Folder name
   * @param {string} folderData.parentId - Parent folder ID (null for root)
   * @returns {Promise<Object>}
   */
  async addFolder(collectionId, folderData) {
    return api.post(`/collections/${collectionId}/folders`, folderData);
  },

  /**
   * Duplicate a collection
   * @param {string} id - Collection ID to duplicate
   * @returns {Promise<Object>}
   */
  async duplicateCollection(id) {
    return api.post(`/collections/${id}/duplicate`);
  },
};

export default collectionService;

import api from './api';

/**
 * Run service
 * Handles collection run results storage and export
 */
const runService = {
  /**
   * Save collection run results
   * @param {Object} data - Run data
   * @param {string} data.collectionId - Collection ID
   * @param {string} data.name - Run name
   * @param {string} data.status - Run status (completed, failed, stopped)
   * @param {Object} data.summary - Run summary stats
   * @param {Array} data.results - Individual request results
   * @returns {Promise<Object>}
   */
  async saveRun(data) {
    return api.post('/runs', data);
  },

  /**
   * Get all runs
   * @returns {Promise<Array>}
   */
  async getRuns() {
    return api.get('/runs');
  },

  /**
   * Get specific run details
   * @param {string} id - Run ID
   * @returns {Promise<Object>}
   */
  async getRunDetails(id) {
    return api.get(`/runs/${id}`);
  },

  /**
   * Export run as JSON
   * @param {string} id - Run ID
   * @returns {Promise<Object>}
   */
  async exportRunJSON(id) {
    return api.get(`/runs/${id}/export/json`);
  },

  /**
   * Export run as PDF
   * @param {string} id - Run ID
   * @returns {Promise<Blob>}
   */
  async exportRunPDF(id) {
    const response = await fetch(`${api.defaults.baseURL}/runs/${id}/export/pdf`, {
      headers: {
        Authorization: `Bearer ${useAuthStore.getState().token}`,
      },
    });
    return response.blob();
  },
};

export default runService;

import { create } from 'zustand';
import requestService from '../services/request.service';
import { executeRequest as executeHTTP } from '../lib/httpExecutor';
import { runAssertions } from '../lib/assertionEngine';

/**
 * Request store
 * Manages requests state and execution
 */
export const useRequestStore = create((set, get) => ({
  requests: [],
  activeRequest: null,
  response: null,
  loading: false,
  executing: false,
  error: null,

  /**
   * Fetch requests for a collection
   * @param {string} collectionId - Collection ID
   */
  fetchRequests: async (collectionId) => {
    set({ loading: true, error: null });
    try {
      const response = await requestService.getRequests(collectionId);
      set({ requests: response.data || response, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  /**
   * Set active request
   * @param {Object} request - Request object
   */
  setActiveRequest: (request) => {
    set({ activeRequest: request, response: null });
  },

  /**
   * Execute the active request
   */
  executeRequest: async () => {
    const { activeRequest } = get();
    if (!activeRequest) return;

    set({ executing: true, error: null });
    try {
      // Execute HTTP request
      const response = await executeHTTP(activeRequest);
      
      // Run assertions if test rules exist
      let assertionResults = [];
      if (activeRequest.testRules && activeRequest.testRules.length > 0) {
        assertionResults = runAssertions(response, activeRequest.testRules);
      }

      set({
        response: {
          ...response,
          assertions: assertionResults,
        },
        executing: false,
      });

      return response;
    } catch (error) {
      set({ error: error.message, executing: false });
      throw error;
    }
  },

  /**
   * Save current request
   * @param {Object} requestData - Request data to save
   */
  saveRequest: async (requestData) => {
    set({ loading: true, error: null });
    try {
      let response;
      if (requestData._id) {
        // Update existing request
        response = await requestService.updateRequest(requestData._id, requestData);
        set((state) => ({
          requests: state.requests.map((req) =>
            req._id === requestData._id ? response.data || response : req
          ),
          activeRequest: response.data || response,
          loading: false,
        }));
      } else {
        // Create new request
        response = await requestService.createRequest(requestData);
        set((state) => ({
          requests: [...state.requests, response.data || response],
          activeRequest: response.data || response,
          loading: false,
        }));
      }
      return response.data || response;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  /**
   * Delete a request
   * @param {string} id - Request ID
   */
  deleteRequest: (id) => {
    set((state) => ({
      requests: state.requests.filter((req) => req._id !== id),
      activeRequest: state.activeRequest?._id === id ? null : state.activeRequest,
    }));
  },

  /**
   * Clear response
   */
  clearResponse: () => {
    set({ response: null });
  },

  /**
   * Clear all requests
   */
  clearRequests: () => {
    set({ requests: [], activeRequest: null, response: null });
  },
}));

import { create } from 'zustand';
import collectionService from '../services/collection.service';

/**
 * Collection store
 * Manages collections state and operations
 */
export const useCollectionStore = create((set, get) => ({
  collections: [],
  activeCollection: null,
  loading: false,
  error: null,

  /**
   * Fetch all user collections
   */
  fetchCollections: async () => {
    set({ loading: true, error: null });
    try {
      const response = await collectionService.getCollections();
      set({ collections: response.data || response, loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  /**
   * Create a new collection
   * @param {Object} data - Collection data (name, description)
   * @returns {Object} Created collection
   */
  createCollection: async (data) => {
    set({ loading: true, error: null });
    try {
      const response = await collectionService.createCollection(data);
      const newCollection = response.data || response;
      
      // Add to local state
      set((state) => ({
        collections: [...state.collections, newCollection],
        loading: false
      }));
      
      return newCollection;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  /**
   * Set active collection
   * @param {Object} collection - Collection object
   */
  setActiveCollection: (collection) => {
    set({ activeCollection: collection });
  },

  /**
   * Add a new collection
   * @param {Object} collection - New collection object
   */
  addCollection: (collection) => {
    set((state) => ({
      collections: [...state.collections, collection],
    }));
  },

  /**
   * Update an existing collection
   * @param {string} id - Collection ID
   * @param {Object} updates - Updated data
   */
  updateCollection: (id, updates) => {
    set((state) => ({
      collections: state.collections.map((col) =>
        col._id === id ? { ...col, ...updates } : col
      ),
      activeCollection:
        state.activeCollection?._id === id
          ? { ...state.activeCollection, ...updates }
          : state.activeCollection,
    }));
  },

  /**
   * Delete a collection
   * @param {string} id - Collection ID
   */
  deleteCollection: (id) => {
    set((state) => ({
      collections: state.collections.filter((col) => col._id !== id),
      activeCollection:
        state.activeCollection?._id === id ? null : state.activeCollection,
    }));
  },

  /**
   * Clear all collections
   */
  clearCollections: () => {
    set({ collections: [], activeCollection: null });
  },
}));

import { ApiError } from '../utils/ApiError.js';
import Collection from '../models/Collection.model.js';

/**
 * Collections Service
 * Handles collections business logic with MongoDB
 */
export const collectionsService = {
  /**
   * Get all collections for a user
   * @param {string} userId - User ID
   * @returns {Promise<Array>}
   */
  async getCollections(userId = null) {
    const query = userId ? { userId } : {};
    const collections = await Collection.find(query)
      .sort({ createdAt: -1 })
      .lean();
    return collections;
  },

  /**
   * Create new collection
   * @param {Object} data - Collection data
   * @param {string} userId - User ID
   * @returns {Promise<Object>}
   */
  async createCollection({ name, description }, userId = 'temp_user') {
    const collection = await Collection.create({
      name,
      description: description || '',
      userId,
      requests: [],
    });

    return collection.toObject();
  },

  /**
   * Get collection by ID
   * @param {string} id - Collection ID
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<Object|null>}
   */
  async getCollectionById(id, userId = null) {
    const query = { _id: id };
    if (userId) {
      query.userId = userId;
    }

    const collection = await Collection.findOne(query).lean();
    return collection;
  },

  /**
   * Update collection
   * @param {string} id - Collection ID
   * @param {Object} updates - Updates to apply
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<Object|null>}
   */
  async updateCollection(id, updates, userId = null) {
    const query = { _id: id };
    if (userId) {
      query.userId = userId;
    }

    // Prevent updating userId
    delete updates.userId;

    const collection = await Collection.findOneAndUpdate(
      query,
      { $set: updates },
      { new: true, runValidators: true }
    ).lean();

    return collection;
  },

  /**
   * Delete collection
   * @param {string} id - Collection ID
   * @param {string} userId - User ID (for authorization)
   * @returns {Promise<boolean>}
   */
  async deleteCollection(id, userId = null) {
    const query = { _id: id };
    if (userId) {
      query.userId = userId;
    }

    const result = await Collection.deleteOne(query);

    if (result.deletedCount === 0) {
      throw ApiError.notFound('Collection not found');
    }

    return true;
  },
};


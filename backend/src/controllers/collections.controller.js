import { collectionsService } from '../services/collections.service.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Collections Controller
 * Handles collection-related requests
 */
export const collectionsController = {
  /**
   * Get all collections
   * @route GET /api/v1/collections
   */
  async getCollections(req, res, next) {
    try {
      const collections = await collectionsService.getCollections();

      res.status(200).json({
        success: true,
        data: collections,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Create new collection
   * @route POST /api/v1/collections
   */
  async createCollection(req, res, next) {
    try {
      const { name, description } = req.body;

      if (!name) {
        throw ApiError.badRequest('Collection name is required');
      }

      // TODO: Replace with actual user ID from auth middleware
      const userId = '507f1f77bcf86cd799439011'; // Temporary placeholder

      const collection = await collectionsService.createCollection({
        name,
        description,
      }, userId);

      res.status(201).json({
        success: true,
        message: 'Collection created successfully',
        data: collection,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get collection by ID
   * @route GET /api/v1/collections/:id
   */
  async getCollectionById(req, res, next) {
    try {
      const { id } = req.params;
      const collection = await collectionsService.getCollectionById(id);

      if (!collection) {
        throw ApiError.notFound('Collection not found');
      }

      res.status(200).json({
        success: true,
        data: collection,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Update collection
   * @route PUT /api/v1/collections/:id
   */
  async updateCollection(req, res, next) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const collection = await collectionsService.updateCollection(id, updates);

      if (!collection) {
        throw ApiError.notFound('Collection not found');
      }

      res.status(200).json({
        success: true,
        message: 'Collection updated successfully',
        data: collection,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Delete collection
   * @route DELETE /api/v1/collections/:id
   */
  async deleteCollection(req, res, next) {
    try {
      const { id } = req.params;
      await collectionsService.deleteCollection(id);

      res.status(200).json({
        success: true,
        message: 'Collection deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  },
};

import { Router } from 'express';
import { collectionsController } from '../controllers/collections.controller.js';

const router = Router();

/**
 * @route   GET /api/v1/collections
 * @desc    Get all collections for user
 * @access  Private
 */
router.get('/', collectionsController.getCollections);

/**
 * @route   POST /api/v1/collections
 * @desc    Create a new collection
 * @access  Private
 */
router.post('/', collectionsController.createCollection);

/**
 * @route   GET /api/v1/collections/:id
 * @desc    Get collection by ID
 * @access  Private
 */
router.get('/:id', collectionsController.getCollectionById);

/**
 * @route   PUT /api/v1/collections/:id
 * @desc    Update collection
 * @access  Private
 */
router.put('/:id', collectionsController.updateCollection);

/**
 * @route   DELETE /api/v1/collections/:id
 * @desc    Delete collection
 * @access  Private
 */
router.delete('/:id', collectionsController.deleteCollection);

export default router;

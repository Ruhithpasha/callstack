import { z } from 'zod';

/**
 * Collection schema
 */
export const collectionSchema = z.object({
  name: z.string().min(1, 'Collection name is required').max(100, 'Name too long'),
  description: z.string().max(500, 'Description too long').optional(),
});

/**
 * Folder schema
 */
export const folderSchema = z.object({
  name: z.string().min(1, 'Folder name is required').max(100, 'Name too long'),
  parentId: z.string().nullable().optional(),
});

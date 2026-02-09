import { z } from 'zod';

/**
 * Key-value pair schema (for params, headers)
 */
const keyValueSchema = z.object({
  key: z.string(),
  value: z.string(),
  enabled: z.boolean().default(true),
});

/**
 * Request body schema
 */
const bodySchema = z.object({
  type: z.enum(['none', 'json', 'form-data']).default('none'),
  content: z.any().optional(),
});

/**
 * Authentication schema
 */
const authSchema = z.object({
  type: z.enum(['none', 'bearer', 'api-key', 'basic']).default('none'),
  token: z.string().optional(),
  apiKey: z
    .object({
      key: z.string(),
      value: z.string(),
      addTo: z.enum(['header', 'query']).default('header'),
    })
    .optional(),
  basic: z
    .object({
      username: z.string(),
      password: z.string(),
    })
    .optional(),
});

/**
 * Test rule schema
 */
export const testRuleSchema = z.object({
  type: z.enum(['status', 'jsonField', 'responseTime', 'contains']),
  field: z.string().optional(),
  operator: z
    .enum(['equals', 'notEquals', 'exists', 'notExists', 'contains', 'lessThan', 'greaterThan'])
    .optional(),
  expected: z.any().optional(),
});

/**
 * Request schema
 */
export const requestSchema = z.object({
  name: z.string().min(1, 'Request name is required').max(100, 'Name too long'),
  method: z.enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS']).default('GET'),
  url: z.string().url('Invalid URL').or(z.string().startsWith('http://')).or(z.string().startsWith('https://')),
  collectionId: z.string().optional(),
  folderId: z.string().nullable().optional(),
  params: z.array(keyValueSchema).default([]),
  headers: z.array(keyValueSchema).default([]),
  body: bodySchema.default({ type: 'none' }),
  auth: authSchema.default({ type: 'none' }),
  testRules: z.array(testRuleSchema).default([]),
});

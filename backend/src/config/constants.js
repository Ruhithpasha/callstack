export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'];

export const AUTH_TYPES = {
  NONE: 'none',
  BEARER: 'bearer',
  API_KEY: 'api-key',
  BASIC: 'basic',
};

export const BODY_TYPES = {
  NONE: 'none',
  JSON: 'json',
  FORM_DATA: 'form-data',
};

export const ASSERTION_TYPES = {
  STATUS: 'status',
  JSON_FIELD: 'jsonField',
  CONTAINS: 'contains',
  RESPONSE_TIME: 'responseTime',
};

export const ASSERTION_OPERATORS = {
  EQUALS: 'equals',
  EXISTS: 'exists',
  CONTAINS: 'contains',
  LESS_THAN: 'lessThan',
  GREATER_THAN: 'greaterThan',
};

export const RUN_STATUS = {
  RUNNING: 'running',
  COMPLETED: 'completed',
  FAILED: 'failed',
  STOPPED: 'stopped',
};

export const RESULT_STATUS = {
  PASSED: 'passed',
  FAILED: 'failed',
};

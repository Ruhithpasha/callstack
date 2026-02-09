/**
 * Get value from JSON object using dot notation path
 * @param {Object} obj - JSON object
 * @param {string} path - Dot notation path (e.g., "user.name")
 * @returns {*} Value at path or undefined
 */
function getJsonPath(obj, path) {
  if (!obj || !path) return undefined;
  
  const keys = path.split('.');
  let value = obj;
  
  for (const key of keys) {
    if (value === null || value === undefined) return undefined;
    value = value[key];
  }
  
  return value;
}

/**
 * Run all test assertions on a response
 * @param {Object} response - HTTP response object
 * @param {Array} testRules - Array of test rule objects
 * @returns {Array} Array of assertion results
 */
export function runAssertions(response, testRules = []) {
  if (!testRules || testRules.length === 0) return [];

  return testRules.map((rule) => {
    try {
      switch (rule.type) {
        case 'status':
          return assertStatus(response, rule);
        case 'jsonField':
          return assertJsonField(response, rule);
        case 'responseTime':
          return assertResponseTime(response, rule);
        case 'contains':
          return assertContains(response, rule);
        default:
          return {
            type: rule.type,
            passed: false,
            message: `Unknown assertion type: ${rule.type}`,
          };
      }
    } catch (error) {
      return {
        type: rule.type,
        passed: false,
        message: `Assertion error: ${error.message}`,
      };
    }
  });
}

/**
 * Assert HTTP status code
 * @param {Object} response - HTTP response
 * @param {Object} rule - Assertion rule
 * @returns {Object} Assertion result
 */
function assertStatus(response, rule) {
  const { expected, operator = 'equals' } = rule;
  const actual = response.status;
  let passed = false;
  let message = '';

  switch (operator) {
    case 'equals':
      passed = actual === expected;
      message = `Status ${actual} ${passed ? '==' : '!='} ${expected}`;
      break;
    case 'notEquals':
      passed = actual !== expected;
      message = `Status ${actual} ${passed ? '!=' : '=='} ${expected}`;
      break;
    case 'greaterThan':
      passed = actual > expected;
      message = `Status ${actual} ${passed ? '>' : '<='} ${expected}`;
      break;
    case 'lessThan':
      passed = actual < expected;
      message = `Status ${actual} ${passed ? '<' : '>='} ${expected}`;
      break;
    default:
      passed = actual === expected;
      message = `Status ${actual} ${passed ? '==' : '!='} ${expected}`;
  }

  return { type: 'status', passed, message };
}

/**
 * Assert JSON field value or existence
 * @param {Object} response - HTTP response
 * @param {Object} rule - Assertion rule
 * @returns {Object} Assertion result
 */
function assertJsonField(response, rule) {
  const { field, operator = 'exists', expected } = rule;
  const value = getJsonPath(response.body, field);
  let passed = false;
  let message = '';

  switch (operator) {
    case 'exists':
      passed = value !== undefined && value !== null;
      message = `Field "${field}" ${passed ? 'exists' : 'does not exist'}`;
      break;
    case 'notExists':
      passed = value === undefined || value === null;
      message = `Field "${field}" ${passed ? 'does not exist' : 'exists'}`;
      break;
    case 'equals':
      passed = value === expected;
      message = `Field "${field}" = ${JSON.stringify(value)} ${passed ? '==' : '!='} ${JSON.stringify(expected)}`;
      break;
    case 'notEquals':
      passed = value !== expected;
      message = `Field "${field}" = ${JSON.stringify(value)} ${passed ? '!=' : '=='} ${JSON.stringify(expected)}`;
      break;
    case 'contains':
      passed = String(value).includes(String(expected));
      message = `Field "${field}" ${passed ? 'contains' : 'does not contain'} "${expected}"`;
      break;
    default:
      passed = value !== undefined;
      message = `Field "${field}" ${passed ? 'exists' : 'does not exist'}`;
  }

  return { type: 'jsonField', passed, message };
}

/**
 * Assert response time
 * @param {Object} response - HTTP response
 * @param {Object} rule - Assertion rule
 * @returns {Object} Assertion result
 */
function assertResponseTime(response, rule) {
  const { expected, operator = 'lessThan' } = rule;
  const actual = response.time;
  let passed = false;
  let message = '';

  switch (operator) {
    case 'lessThan':
      passed = actual < expected;
      message = `Response time ${actual}ms ${passed ? '<' : '>='} ${expected}ms`;
      break;
    case 'greaterThan':
      passed = actual > expected;
      message = `Response time ${actual}ms ${passed ? '>' : '<='} ${expected}ms`;
      break;
    case 'equals':
      passed = actual === expected;
      message = `Response time ${actual}ms ${passed ? '==' : '!='} ${expected}ms`;
      break;
    default:
      passed = actual < expected;
      message = `Response time ${actual}ms ${passed ? '<' : '>='} ${expected}ms`;
  }

  return { type: 'responseTime', passed, message };
}

/**
 * Assert response body contains text
 * @param {Object} response - HTTP response
 * @param {Object} rule - Assertion rule
 * @returns {Object} Assertion result
 */
function assertContains(response, rule) {
  const { expected } = rule;
  const bodyString = typeof response.body === 'string' 
    ? response.body 
    : JSON.stringify(response.body);
  
  const passed = bodyString.includes(expected);
  const message = `Response body ${passed ? 'contains' : 'does not contain'} "${expected}"`;

  return { type: 'contains', passed, message };
}

export { getJsonPath };

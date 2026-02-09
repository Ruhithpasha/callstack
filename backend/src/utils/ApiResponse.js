/**
 * Standard API Response wrapper
 */
export class ApiResponse {
  constructor(success, data = null, message = '', pagination = null) {
    this.success = success;
    if (data !== null) this.data = data;
    if (message) this.message = message;
    if (pagination) this.pagination = pagination;
  }

  static success(data, message = 'Success', pagination = null) {
    return new ApiResponse(true, data, message, pagination);
  }

  static error(message, errors = null) {
    const response = new ApiResponse(false, null, message);
    if (errors) {
      response.error = {
        message,
        details: errors,
      };
    }
    return response;
  }
}

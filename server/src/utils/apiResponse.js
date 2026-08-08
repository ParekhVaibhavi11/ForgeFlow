// Standardized API Response Helper
class ApiResponse {
  static success(res, message = 'Success', data = null, statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      error: null
    });
  }

  static error(res, message = 'An error occurred', error = null, statusCode = 500) {
    return res.status(statusCode).json({
      success: false,
      message,
      data: null,
      error: error || message
    });
  }
}

module.exports = ApiResponse;

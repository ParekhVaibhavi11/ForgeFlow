const ApiResponse = require('../utils/apiResponse');

const errorHandler = (err, req, res, next) => {
  console.error('💥 Unhandled Error:', err);

  // Prisma Known Request Errors
  if (err.code && err.code.startsWith('P')) {
    if (err.code === 'P2002') {
      const field = err.meta?.target ? err.meta.target.join(', ') : 'field';
      return ApiResponse.error(res, `A record with this unique ${field} already exists.`, err.message, 409);
    }
    if (err.code === 'P2025') {
      return ApiResponse.error(res, 'Record not found in database.', err.message, 404);
    }
    return ApiResponse.error(res, `Database error: ${err.message}`, err.code, 400);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  return ApiResponse.error(res, message, process.env.NODE_ENV === 'development' ? err.stack : null, statusCode);
};

module.exports = errorHandler;

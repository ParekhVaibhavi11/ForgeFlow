const ApiResponse = require('../utils/apiResponse');

const validateRequest = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params
    });
    req.body = parsed.body || req.body;
    req.query = parsed.query || req.query;
    req.params = parsed.params || req.params;
    next();
  } catch (error) {
    if (error.errors) {
      const formattedErrors = error.errors.map(err => `${err.path.join('.')}: ${err.message}`).join(', ');
      return ApiResponse.error(res, `Validation Error: ${formattedErrors}`, formattedErrors, 400);
    }
    return ApiResponse.error(res, 'Invalid request data.', error.message, 400);
  }
};

module.exports = validateRequest;

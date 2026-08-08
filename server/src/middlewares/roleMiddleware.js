const ApiResponse = require('../utils/apiResponse');

const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return ApiResponse.error(res, 'Unauthenticated user.', null, 401);
    }

    // ADMIN has full system access across all endpoints
    if (req.user.role === 'ADMIN') {
      return next();
    }

    if (!allowedRoles.includes(req.user.role)) {
      return ApiResponse.error(
        res,
        `Access forbidden. Requires one of the following roles: [${allowedRoles.join(', ')}]. Your role: ${req.user.role}`,
        null,
        403
      );
    }

    next();
  };
};

module.exports = roleMiddleware;

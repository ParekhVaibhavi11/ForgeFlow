const jwt = require('jsonwebtoken');
const env = require('../config/env');
const prisma = require('../config/db');
const ApiResponse = require('../utils/apiResponse');

const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return ApiResponse.error(res, 'Authentication required. No token provided.', null, 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        isVerified: true
      }
    });

    if (!user) {
      return ApiResponse.error(res, 'Invalid token. User no longer exists.', null, 401);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return ApiResponse.error(res, 'Token expired. Please log in again.', null, 401);
    }
    return ApiResponse.error(res, 'Invalid token authorization.', error.message, 401);
  }
};

module.exports = authMiddleware;

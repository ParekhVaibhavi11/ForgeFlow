const rateLimitStore = new Map();

/**
 * Lightweight in-memory rate limiter middleware.
 * Prevents brute-force credential stuffing and OTP spam on auth routes.
 */
const rateLimiter = ({ windowMs = 15 * 60 * 1000, maxRequests = 20, message = 'Too many requests. Please try again later.' }) => {
  return (req, res, next) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'global';
    const key = `${req.path}_${ip}`;
    const now = Date.now();

    let record = rateLimitStore.get(key);

    if (!record || now > record.resetTime) {
      record = { count: 1, resetTime: now + windowMs };
      rateLimitStore.set(key, record);
      return next();
    }

    record.count += 1;

    if (record.count > maxRequests) {
      return res.status(429).json({
        success: false,
        message,
        retryAfterSeconds: Math.ceil((record.resetTime - now) / 1000)
      });
    }

    return next();
  };
};

module.exports = rateLimiter;

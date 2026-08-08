const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const validateRequest = require('../../middlewares/validateRequest');
const authMiddleware = require('../../middlewares/authMiddleware');
const rateLimiter = require('../../middlewares/rateLimiter');
const {
  signupSchema,
  loginSchema,
  forgotPasswordSchema,
  verifyOtpSchema,
  resetPasswordSchema
} = require('./auth.validation');

const authLimiter = rateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 20,
  message: 'Too many authentication attempts. Please try again after 15 minutes.'
});

router.post('/signup', authLimiter, validateRequest(signupSchema), authController.signup);
router.post('/login', authLimiter, validateRequest(loginSchema), authController.login);
router.post('/forgot-password', authLimiter, validateRequest(forgotPasswordSchema), authController.forgotPassword);
router.post('/verify-otp', authLimiter, validateRequest(verifyOtpSchema), authController.verifyOtp);
router.post('/reset-password', authLimiter, validateRequest(resetPasswordSchema), authController.resetPassword);
router.get('/me', authMiddleware, authController.getMe);

module.exports = router;

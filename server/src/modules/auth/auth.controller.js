const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const authService = require('./auth.service');

const signup = asyncHandler(async (req, res) => {
  const result = await authService.signup(req.body);
  return ApiResponse.success(res, 'Account created successfully', result, 201);
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  return ApiResponse.success(res, 'Login successful', result, 200);
});

const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body);
  return await ApiResponse.success(res, result.message, null, 200);
});

const verifyOtp = asyncHandler(async (req, res) => {
  const result = await authService.verifyOtp(req.body);
  return ApiResponse.success(res, result.message, result, 200);
});

const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPassword(req.body);
  return ApiResponse.success(res, result.message, null, 200);
});

const getMe = asyncHandler(async (req, res) => {
  return ApiResponse.success(res, 'User session valid', { user: req.user }, 200);
});

module.exports = {
  signup,
  login,
  forgotPassword,
  verifyOtp,
  resetPassword,
  getMe
};

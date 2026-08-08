import axiosClient from './axiosClient';

export const authApi = {
  login: (credentials) => axiosClient.post('/auth/login', credentials),
  signup: (userData) => axiosClient.post('/auth/signup', userData),
  forgotPassword: (data) => axiosClient.post('/auth/forgot-password', data),
  verifyOtp: (data) => axiosClient.post('/auth/verify-otp', data),
  resetPassword: (data) => axiosClient.post('/auth/reset-password', data),
  getMe: () => axiosClient.get('/auth/me'),
  getProfile: () => axiosClient.get('/users/profile'),
  updateProfile: (data) => axiosClient.put('/users/profile', data),
  changePassword: (data) => axiosClient.post('/users/change-password', data),
  listUsers: (params) => axiosClient.get('/users', { params })
};

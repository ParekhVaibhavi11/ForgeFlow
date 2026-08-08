const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/apiResponse');
const prisma = require('../../config/db');
const bcrypt = require('bcryptjs');

const getProfile = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      isVerified: true,
      createdAt: true
    }
  });
  return ApiResponse.success(res, 'User profile fetched successfully', user);
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const updatedUser = await prisma.user.update({
    where: { id: req.user.id },
    data: {
      ...(name && { name: name.trim() }),
      ...(phone !== undefined && { phone: phone.trim() })
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      createdAt: true
    }
  });
  return ApiResponse.success(res, 'Profile updated successfully', updatedUser);
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return ApiResponse.error(res, 'Current password and new password are required.', null, 400);
  }

  if (newPassword.length < 6 || !/\d/.test(newPassword)) {
    return ApiResponse.error(res, 'New password must be at least 6 characters long and contain at least one number.', null, 400);
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    return ApiResponse.error(res, 'Current password is incorrect.', null, 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: req.user.id },
    data: { passwordHash }
  });

  return ApiResponse.success(res, 'Password changed successfully', null);
});

const listUsers = asyncHandler(async (req, res) => {
  const { role } = req.query;
  const users = await prisma.user.findMany({
    where: {
      ...(role && { role })
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true
    },
    orderBy: { name: 'asc' }
  });
  return ApiResponse.success(res, 'Users fetched successfully', users);
});

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  listUsers
};

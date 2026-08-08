const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const prisma = require('../../config/db');
const env = require('../../config/env');
const { generateOtp, sendOtpEmail } = require('./otp.service');
const { verifyEmailDeliverability } = require('../../utils/emailValidator');

const signup = async ({ name, email, password, role, phone }) => {
  const normalizedEmail = email.toLowerCase().trim();

  // Section 6: Server-side Admin Registration Guard
  if (role === 'ADMIN') {
    throw new Error('Public registration for Admin accounts is not permitted.');
  }

  // Section 3: Server-side Email Deliverability & MX Verification
  await verifyEmailDeliverability(normalizedEmail);

  // Check existing user
  const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existingUser) {
    throw new Error('A user account with this email address already exists.');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      name,
      email: normalizedEmail,
      passwordHash,
      role: role || 'OPERATOR',
      phone: phone || null,
      isVerified: true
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

  const token = jwt.sign(
    { userId: user.id, role: user.role, email: user.email },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );

  return { user, token };
};

const login = async ({ email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();

  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (!user) {
    throw new Error('Invalid email address or password.');
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new Error('Invalid email address or password.');
  }

  const token = jwt.sign(
    { userId: user.id, role: user.role, email: user.email },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );

  const userSanitized = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone
  };

  return { user: userSanitized, token };
};

// Step 1: Request OTP
const forgotPassword = async ({ email }) => {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (!user) {
    return { message: 'If an account exists with that email, a 6-digit OTP code has been sent.' };
  }

  const otpCode = generateOtp();
  const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
  const hashedOtp = await bcrypt.hash(otpCode, 8);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      otpCode: hashedOtp,
      otpExpiresAt,
      resetToken: null,
      resetTokenExpiresAt: null
    }
  });

  await sendOtpEmail(normalizedEmail, otpCode);

  return { message: '6-digit OTP sent successfully. Please check your inbox or server logs.' };
};

// Step 2: Verify OTP & Generate Reset Token
const verifyOtp = async ({ email, otpCode }) => {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (!user || !user.otpCode || !user.otpExpiresAt) {
    throw new Error('Invalid or expired OTP code.');
  }

  if (new Date() > user.otpExpiresAt) {
    throw new Error('OTP code has expired. Please request a new one.');
  }

  const isOtpValid = await bcrypt.compare(otpCode, user.otpCode);
  if (!isOtpValid) {
    throw new Error('Invalid OTP code.');
  }

  // Issue a short-lived reset token (15 mins)
  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      otpCode: null,
      otpExpiresAt: null,
      resetToken,
      resetTokenExpiresAt
    }
  });

  return { verified: true, resetToken, message: 'OTP verified. You may now set a new password.' };
};

// Step 3: Reset Password using Reset Token
const resetPassword = async ({ email, resetToken, newPassword }) => {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (!user || !user.resetToken || user.resetToken !== resetToken || !user.resetTokenExpiresAt) {
    throw new Error('Invalid or expired reset token. Please restart the password reset process.');
  }

  if (new Date() > user.resetTokenExpiresAt) {
    throw new Error('Reset session has expired. Please request a new OTP code.');
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      resetToken: null,
      resetTokenExpiresAt: null
    }
  });

  return { message: 'Password has been reset successfully. You can now log in.' };
};

module.exports = {
  signup,
  login,
  forgotPassword,
  verifyOtp,
  resetPassword
};

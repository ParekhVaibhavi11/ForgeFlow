const { z } = require('zod');

const passwordRegex = /^(?=.*[0-9]).{6,}$/;
const passwordMessage = 'Password must be at least 6 characters and contain at least one number (0-9).';

const signupSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address'),
    password: z.string().regex(passwordRegex, passwordMessage),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    role: z.enum(['MANUFACTURING_MANAGER', 'OPERATOR', 'INVENTORY_MANAGER']).optional().default('OPERATOR'),
    phone: z.string().optional()
  }).refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  })
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(1, 'Password is required')
  })
});

const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Please enter a valid email address')
  })
});

const verifyOtpSchema = z.object({
  body: z.object({
    email: z.string().email('Please enter a valid email address'),
    otpCode: z.string().length(6, 'OTP code must be exactly 6 digits')
  })
});

const resetPasswordSchema = z.object({
  body: z.object({
    email: z.string().email('Please enter a valid email address'),
    resetToken: z.string().min(1, 'Reset token is required'),
    newPassword: z.string().regex(passwordRegex, passwordMessage)
  })
});

module.exports = {
  signupSchema,
  loginSchema,
  forgotPasswordSchema,
  verifyOtpSchema,
  resetPasswordSchema
};

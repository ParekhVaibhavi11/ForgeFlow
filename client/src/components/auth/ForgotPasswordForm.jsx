import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '../../api/authApi';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { KeyRound, Mail, ArrowLeft, ShieldCheck, Lock, CheckCircle2 } from 'lucide-react';

const step1Schema = z.object({
  email: z.string().email('Please enter a valid email address')
});

const step2Schema = z.object({
  otpCode: z.string().length(6, 'OTP must be exactly 6 digits')
});

const passwordRegex = /^(?=.*[0-9]).{6,}$/;
const step3Schema = z.object({
  newPassword: z.string().regex(passwordRegex, 'Password must be at least 6 characters and contain at least one number (0-9)'),
  confirmPassword: z.string().min(1, 'Please confirm your new password')
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
});

export const ForgotPasswordForm = () => {
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Step 1 Form
  const {
    register: reg1,
    handleSubmit: handleStep1,
    formState: { errors: err1 }
  } = useForm({ resolver: zodResolver(step1Schema) });

  // Step 2 Form
  const {
    register: reg2,
    handleSubmit: handleStep2,
    formState: { errors: err2 }
  } = useForm({ resolver: zodResolver(step2Schema) });

  // Step 3 Form
  const {
    register: reg3,
    handleSubmit: handleStep3,
    formState: { errors: err3 }
  } = useForm({ resolver: zodResolver(step3Schema) });

  // Step 1 Submit: Send OTP
  const onStep1Submit = async (data) => {
    setLoading(true);
    try {
      const res = await authApi.forgotPassword({ email: data.email });
      if (res.success) {
        setEmail(data.email);
        setStep(2);
        toast.success('6-digit OTP code sent! Check your inbox or dev server log.');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to send OTP code');
    } finally {
      setLoading(false);
    }
  };

  // Step 2 Submit: Verify OTP & get Reset Token
  const onStep2Submit = async (data) => {
    setLoading(true);
    try {
      const res = await authApi.verifyOtp({ email, otpCode: data.otpCode });
      if (res.success && res.data?.resetToken) {
        setResetToken(res.data.resetToken);
        setStep(3);
        toast.success('OTP verified successfully. Set your new password.');
      }
    } catch (err) {
      toast.error(err.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  // Step 3 Submit: Reset Password
  const onStep3Submit = async (data) => {
    if (!resetToken) {
      toast.error('Reset token missing. Please restart the process.');
      setStep(1);
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.resetPassword({
        email,
        resetToken,
        newPassword: data.newPassword
      });

      if (res.success) {
        toast.success('Password updated successfully! Please log in with your new password.');
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Step Progress Indicator */}
      <div className="mb-6 flex items-center justify-between px-4">
        <div className={`flex flex-col items-center ${step >= 1 ? 'text-emerald-600 font-bold' : 'text-slate-400'}`}>
          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${step >= 1 ? 'border-emerald-600 bg-emerald-50 text-emerald-700 font-bold' : 'border-slate-300'}`}>1</span>
          <span className="text-[10px] mt-1">Email</span>
        </div>
        <div className={`flex-1 h-0.5 mx-2 ${step >= 2 ? 'bg-emerald-600' : 'bg-slate-200'}`}></div>
        <div className={`flex flex-col items-center ${step >= 2 ? 'text-emerald-600 font-bold' : 'text-slate-400'}`}>
          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${step >= 2 ? 'border-emerald-600 bg-emerald-50 text-emerald-700 font-bold' : 'border-slate-300'}`}>2</span>
          <span className="text-[10px] mt-1">OTP</span>
        </div>
        <div className={`flex-1 h-0.5 mx-2 ${step >= 3 ? 'bg-emerald-600' : 'bg-slate-200'}`}></div>
        <div className={`flex flex-col items-center ${step >= 3 ? 'text-emerald-600 font-bold' : 'text-slate-400'}`}>
          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${step >= 3 ? 'border-emerald-600 bg-emerald-50 text-emerald-700 font-bold' : 'border-slate-300'}`}>3</span>
          <span className="text-[10px] mt-1">New Pass</span>
        </div>
      </div>

      {/* STEP 1: Enter Email */}
      {step === 1 && (
        <div>
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-slate-900">Step 1 — Request Reset Code</h2>
            <p className="text-xs text-slate-500 mt-1">Enter your registered email address</p>
          </div>

          <form onSubmit={handleStep1(onStep1Submit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  {...reg1('email')}
                  placeholder="name@company.com"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                />
              </div>
              {err1.email && <p className="text-xs text-rose-600 mt-1">{err1.email.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-sm flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <KeyRound className="w-4 h-4" />
              <span>{loading ? 'Sending Code...' : 'Send OTP Code'}</span>
            </button>
          </form>
        </div>
      )}

      {/* STEP 2: Verify OTP */}
      {step === 2 && (
        <div>
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-slate-900">Step 2 — Verify 6-Digit OTP</h2>
            <p className="text-xs text-slate-500 mt-1">
              Code sent to <span className="font-semibold text-slate-700">{email}</span> (check server log in dev mode)
            </p>
          </div>

          <form onSubmit={handleStep2(onStep2Submit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">6-Digit Code</label>
              <div className="relative">
                <ShieldCheck className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  maxLength={6}
                  {...reg2('otpCode')}
                  placeholder="123456"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-center tracking-[8px] font-mono text-base font-bold text-emerald-700 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                />
              </div>
              {err2.otpCode && <p className="text-xs text-rose-600 mt-1">{err2.otpCode.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-sm flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{loading ? 'Verifying Code...' : 'Verify & Proceed'}</span>
            </button>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-full py-2 text-xs text-slate-500 hover:text-slate-800 text-center"
            >
              Re-enter Email
            </button>
          </form>
        </div>
      )}

      {/* STEP 3: Set New Password */}
      {step === 3 && (
        <div>
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-slate-900">Step 3 — Set New Password</h2>
            <p className="text-xs text-slate-500 mt-1">Create a new secure password for your account</p>
          </div>

          <form onSubmit={handleStep3(onStep3Submit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  {...reg3('newPassword')}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                />
              </div>
              {err3.newPassword && <p className="text-xs text-rose-600 mt-1">{err3.newPassword.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  {...reg3('confirmPassword')}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                />
              </div>
              {err3.confirmPassword && <p className="text-xs text-rose-600 mt-1">{err3.confirmPassword.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-sm flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <span>{loading ? 'Updating Password...' : 'Reset & Sign In'}</span>
            </button>
          </form>
        </div>
      )}

      <div className="mt-6 text-center text-xs text-slate-500">
        <Link to="/login" className="inline-flex items-center text-emerald-600 hover:underline font-medium">
          <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Return to Login
        </Link>
      </div>
    </div>
  );
};

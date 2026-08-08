import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '../../api/authApi';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ShieldCheck, Lock, ArrowLeft } from 'lucide-react';

const resetPasswordSchema = z.object({
  otpCode: z.string().length(6, 'OTP must be exactly 6 digits'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters')
});

export const OtpVerifyForm = ({ email, onBack }) => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(resetPasswordSchema)
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await authApi.resetPassword({
        email,
        otpCode: data.otpCode,
        newPassword: data.newPassword
      });

      if (res.success) {
        toast.success('Password reset successfully! Please log in with your new password.');
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.message || 'OTP verification / reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-white">Enter Verification OTP</h2>
        <p className="text-xs text-slate-400 mt-1">
          A 6-digit code was sent to <span className="font-semibold text-slate-200">{email}</span> (check server logs in dev mode)
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">6-Digit OTP Code</label>
          <div className="relative">
            <ShieldCheck className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              maxLength={6}
              {...register('otpCode')}
              placeholder="123456"
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900/90 border border-slate-800 rounded-xl text-center tracking-[8px] font-mono text-base font-bold text-brand-400 placeholder-slate-600 focus:outline-none focus:border-brand-500 transition-all"
            />
          </div>
          {errors.otpCode && <p className="text-xs text-rose-400 mt-1">{errors.otpCode.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">New Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="password"
              {...register('newPassword')}
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900/90 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-500 transition-all"
            />
          </div>
          {errors.newPassword && <p className="text-xs text-rose-400 mt-1">{errors.newPassword.message}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          <span>{loading ? 'Verifying & Updating...' : 'Set New Password'}</span>
        </button>
      </form>

      <div className="mt-6 text-center text-xs text-slate-400">
        <button type="button" onClick={onBack} className="inline-flex items-center text-slate-400 hover:text-white">
          <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Re-enter Email
        </button>
      </div>
    </div>
  );
};

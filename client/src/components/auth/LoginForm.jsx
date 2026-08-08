import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '../../api/authApi';
import { useAuthStore } from '../../store/authStore';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LogIn, Mail, Lock, ShieldCheck, Factory, UserCheck, Package } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required')
});

export const LoginForm = () => {
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await authApi.login(data);
      if (res.success && res.data) {
        setAuth(res.data.user, res.data.token);
        toast.success(`Welcome back, ${res.data.user.name}`);
        navigate('/');
      }
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoUser = (email, password) => {
    setValue('email', email);
    setValue('password', password);
    toast.success(`Set login credentials for ${email}`);
  };

  return (
    <div>
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-slate-900">Sign In to ForgeFlow</h2>
        <p className="text-xs text-slate-500 mt-1">Access your manufacturing execution dashboard</p>
      </div>

      {/* Dev-Only Demo Credentials Helper */}
      {import.meta.env.DEV && (
        <div className="mb-6 p-3 rounded-lg bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center">
              <ShieldCheck className="w-3.5 h-3.5 mr-1 text-teal-600" /> Dev Quick-Logins
            </span>
            <span className="text-[10px] text-slate-400 font-mono">Development Mode</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => fillDemoUser('admin@flowmanufact.com', 'Admin@123')}
              className="p-2 rounded-lg bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-800 border border-slate-200 hover:border-teal-300 text-left transition-colors font-medium flex items-center space-x-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
              <div>
                <p className="text-[11px] font-bold leading-none">Admin</p>
                <p className="text-[9px] text-slate-400 font-mono mt-0.5">Admin@123</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => fillDemoUser('manager@flowmanufact.com', 'Manager@123')}
              className="p-2 rounded-lg bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-800 border border-slate-200 hover:border-teal-300 text-left transition-colors font-medium flex items-center space-x-1.5"
            >
              <Factory className="w-3.5 h-3.5 text-amber-600" />
              <div>
                <p className="text-[11px] font-bold leading-none">Mfg Manager</p>
                <p className="text-[9px] text-slate-400 font-mono mt-0.5">Manager@123</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => fillDemoUser('operator@flowmanufact.com', 'Operator@123')}
              className="p-2 rounded-lg bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-800 border border-slate-200 hover:border-teal-300 text-left transition-colors font-medium flex items-center space-x-1.5"
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
              <div>
                <p className="text-[11px] font-bold leading-none">Operator</p>
                <p className="text-[9px] text-slate-400 font-mono mt-0.5">Operator@123</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => fillDemoUser('inventory@flowmanufact.com', 'Inventory@123')}
              className="p-2 rounded-lg bg-white hover:bg-teal-50 text-slate-700 hover:text-teal-800 border border-slate-200 hover:border-teal-300 text-left transition-colors font-medium flex items-center space-x-1.5"
            >
              <Package className="w-3.5 h-3.5 text-purple-600" />
              <div>
                <p className="text-[11px] font-bold leading-none">Inventory Lead</p>
                <p className="text-[9px] text-slate-400 font-mono mt-0.5">Inventory@123</p>
              </div>
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              {...register('email')}
              placeholder="name@company.com"
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600 focus:bg-white transition-colors"
            />
          </div>
          {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-semibold text-slate-700">Password</label>
            <Link to="/forgot-password" className="text-xs text-teal-600 hover:underline font-medium">
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="password"
              {...register('password')}
              placeholder="••••••••"
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-600 focus:bg-white transition-colors"
            />
          </div>
          {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-colors shadow-xs flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          <LogIn className="w-4 h-4" />
          <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
        </button>
      </form>

      <div className="mt-6 text-center text-xs text-slate-500">
        Don't have an account?{' '}
        <Link to="/signup" className="text-teal-600 font-semibold hover:underline">
          Create Account
        </Link>
      </div>
    </div>
  );
};

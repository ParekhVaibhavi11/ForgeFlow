import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { authApi } from '../../api/authApi';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';
import { User, Lock, Save, Shield } from 'lucide-react';
import { ROLE_LABELS } from '../../utils/constants';

export const MyProfile = () => {
  const { user, updateUser } = useAuthStore();
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const { register: regProfile, handleSubmit: handleSubmitProfile } = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || ''
    }
  });

  const { register: regPassword, handleSubmit: handleSubmitPassword, reset: resetPasswordForm } = useForm();

  const onUpdateProfile = async (data) => {
    setProfileLoading(true);
    try {
      const res = await authApi.updateProfile(data);
      if (res.success) {
        updateUser(res.data);
        toast.success('Profile details updated');
      }
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const onChangePassword = async (data) => {
    setPasswordLoading(true);
    try {
      const res = await authApi.changePassword(data);
      if (res.success) {
        toast.success('Password changed successfully');
        resetPasswordForm();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-slate-900">
      {/* Profile Details Form */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center">
          <User className="w-4 h-4 mr-2 text-emerald-600" /> Account Details
        </h3>

        <form onSubmit={handleSubmitProfile(onUpdateProfile)} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              {...regProfile('name')}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address (Read Only)</label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-xs text-slate-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Role</label>
            <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center">
              <Shield className="w-3.5 h-3.5 mr-1.5 text-emerald-600" /> {ROLE_LABELS[user?.role] || user?.role}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
            <input
              type="text"
              {...regProfile('phone')}
              placeholder="+1-555-0199"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={profileLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-sm flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{profileLoading ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </form>
      </div>

      {/* Security & Password Change */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center">
          <Lock className="w-4 h-4 mr-2 text-slate-500" /> Security & Password
        </h3>

        <form onSubmit={handleSubmitPassword(onChangePassword)} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Current Password</label>
            <input
              type="password"
              {...regPassword('currentPassword', { required: true })}
              placeholder="••••••••"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">New Password</label>
            <input
              type="password"
              {...regPassword('newPassword', { required: true, minLength: 6 })}
              placeholder="••••••••"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
            />
            <p className="text-[10px] text-slate-400 mt-1">Must be at least 6 characters and contain at least one number.</p>
          </div>

          <button
            type="submit"
            disabled={passwordLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors shadow-sm disabled:opacity-50"
          >
            {passwordLoading ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

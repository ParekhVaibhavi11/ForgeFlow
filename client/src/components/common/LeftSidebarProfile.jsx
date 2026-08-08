import React from 'react';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { ROLE_LABELS } from '../../utils/constants';
import { User, FileText, LogOut, X, Shield, Phone, Mail } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

export const LeftSidebarProfile = () => {
  const { user, logout } = useAuthStore();
  const { isProfileDrawerOpen, closeProfileDrawer } = useUIStore();
  const navigate = useNavigate();

  if (!isProfileDrawerOpen) return null;

  const handleLogout = () => {
    logout();
    closeProfileDrawer();
    navigate('/login');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={closeProfileDrawer}
      ></div>

      <div className="fixed inset-y-0 left-0 max-w-full flex">
        <div className="w-screen max-w-sm bg-white border-r border-slate-200 text-slate-900 flex flex-col justify-between shadow-xl">
          {/* Header */}
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 flex items-center">
              <User className="w-4 h-4 mr-2 text-emerald-600" /> Account Profile
            </h2>
            <button
              onClick={closeProfileDrawer}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Bio Card */}
          <div className="p-6 flex-1 overflow-y-auto space-y-6">
            <div className="flex flex-col items-center text-center p-5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="w-14 h-14 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xl font-bold mb-3 shadow-sm">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <h3 className="font-bold text-base text-slate-900">{user?.name}</h3>
              <p className="text-xs text-slate-500 flex items-center mt-1">
                <Mail className="w-3.5 h-3.5 mr-1" /> {user?.email}
              </p>
              {user?.phone && (
                <p className="text-xs text-slate-500 flex items-center mt-1">
                  <Phone className="w-3.5 h-3.5 mr-1" /> {user.phone}
                </p>
              )}
              <div className="mt-3 inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <Shield className="w-3 h-3 mr-1" />
                {ROLE_LABELS[user?.role] || user?.role}
              </div>
            </div>

            {/* Links */}
            <nav className="space-y-1.5">
              <Link
                to="/profile"
                onClick={closeProfileDrawer}
                className="flex items-center space-x-3 px-3.5 py-2.5 rounded-lg text-slate-700 hover:bg-slate-100 font-medium text-xs transition-colors"
              >
                <User className="w-4 h-4 text-slate-500" />
                <span>Account Settings</span>
              </Link>
              <Link
                to="/reports"
                onClick={closeProfileDrawer}
                className="flex items-center space-x-3 px-3.5 py-2.5 rounded-lg text-slate-700 hover:bg-slate-100 font-medium text-xs transition-colors"
              >
                <FileText className="w-4 h-4 text-slate-500" />
                <span>My Work Reports & Log</span>
              </Link>
            </nav>
          </div>

          {/* Footer: Logout */}
          <div className="p-5 border-t border-slate-200">
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-medium text-xs transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout Session</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { useAuthStore } from '../../store/authStore';
import { useUIStore } from '../../store/uiStore';
import { ROLE_LABELS } from '../../utils/constants';
import { Menu, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Navbar = () => {
  const { user } = useAuthStore();
  const { toggleProfileDrawer, toggleMasterMenu } = useUIStore();

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 lg:px-6 py-3 shadow-xs">
      <div className="flex items-center justify-between">
        {/* Left Section: User Profile Avatar */}
        <div className="flex items-center space-x-3">
          <button
            onClick={toggleProfileDrawer}
            className="flex items-center space-x-2 p-1 rounded-full hover:bg-slate-100 transition-colors border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
            title="Open Profile Drawer"
          >
            <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <span className="hidden sm:block text-xs font-medium text-slate-700 pr-1">
              {user?.name?.split(' ')[0]}
            </span>
          </button>

          {/* Role Chip */}
          {user?.role && (
            <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
              <ShieldCheck className="w-3.5 h-3.5 mr-1 text-teal-600" />
              {ROLE_LABELS[user.role] || user.role}
            </span>
          )}
        </div>

        {/* Center Section: App Branding with "F" Lettermark Icon */}
        <Link to="/" className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-lg bg-teal-600 text-white shadow-xs flex items-center justify-center font-black text-xl font-mono tracking-tighter select-none">
            F
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold text-slate-900 tracking-tight leading-tight">
              ForgeFlow
            </span>
            <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase">MES Platform</span>
          </div>
        </Link>

        {/* Right Section: Master Navigation Menu */}
        <div className="flex items-center space-x-2">
          <button
            onClick={toggleMasterMenu}
            className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-medium text-xs transition-colors shadow-xs"
          >
            <Menu className="w-4 h-4 text-slate-600" />
            <span className="hidden sm:inline">Master Menu</span>
          </button>
        </div>
      </div>
    </header>
  );
};

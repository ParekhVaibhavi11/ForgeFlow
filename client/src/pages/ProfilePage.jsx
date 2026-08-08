import React from 'react';
import { MyProfile } from '../components/profile/MyProfile';

export const ProfilePage = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Account Settings</h1>
        <p className="text-xs text-slate-500">Manage your account profile and password security</p>
      </div>

      <MyProfile />
    </div>
  );
};

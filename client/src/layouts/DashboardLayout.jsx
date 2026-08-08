import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar';
import { LeftSidebarProfile } from '../components/common/LeftSidebarProfile';
import { RightSidebarMenu } from '../components/common/RightSidebarMenu';

export const DashboardLayout = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-emerald-600 selection:text-white">
      <Navbar />

      <LeftSidebarProfile />
      <RightSidebarMenu />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
};

import React from 'react';
import { Outlet } from 'react-router-dom';

export const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
      <div className="mb-6 flex items-center space-x-2.5">
        <div className="w-10 h-10 rounded-xl bg-teal-600 text-white shadow-xs flex items-center justify-center font-black text-2xl font-mono tracking-tighter select-none">
          F
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-tight">
            ForgeFlow
          </h1>
          <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Manufacturing Execution System</p>
        </div>
      </div>

      <main className="w-full max-w-md bg-white p-8 rounded-xl border border-slate-200 shadow-xs">
        <Outlet />
      </main>

      <footer className="mt-8 text-xs text-slate-400 font-mono">
        ForgeFlow MES Platform
      </footer>
    </div>
  );
};

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center items-center p-4 text-center">
      <div className="w-14 h-14 rounded-2xl bg-teal-600 text-white mb-4 shadow-xs flex items-center justify-center font-black text-3xl font-mono tracking-tighter select-none">
        F
      </div>
      <h1 className="text-3xl font-extrabold text-slate-900 mb-2">404 — Page Not Found</h1>
      <p className="text-xs text-slate-500 max-w-sm mb-6">
        The requested manufacturing module or route does not exist.
      </p>
      <Link
        to="/"
        className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-colors inline-flex items-center space-x-1.5 shadow-xs"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Dashboard</span>
      </Link>
    </div>
  );
};

import React from 'react';

export const KPICard = ({ title, value, icon: Icon, trend, color = 'brand', subtitle }) => {
  const colorStyles = {
    brand: 'border-slate-200 text-slate-900',
    emerald: 'border-emerald-200 text-emerald-700',
    amber: 'border-amber-200 text-amber-700',
    rose: 'border-rose-200 text-rose-700',
    purple: 'border-purple-200 text-purple-700'
  };

  const iconStyles = {
    brand: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    amber: 'bg-amber-50 text-amber-600 border-amber-200',
    rose: 'bg-rose-50 text-rose-600 border-rose-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200'
  };

  return (
    <div className={`p-5 rounded-xl bg-white border ${colorStyles[color] || colorStyles.brand} shadow-xs transition-all hover:shadow-sm`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</span>
        {Icon && (
          <div className={`p-2 rounded-lg border ${iconStyles[color] || iconStyles.brand}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>
      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-2xl font-bold tracking-tight text-slate-900">{value}</span>
        {trend && (
          <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
            {trend}
          </span>
        )}
      </div>
      {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
    </div>
  );
};

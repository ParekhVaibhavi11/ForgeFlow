import React from 'react';

export const StatusBadge = ({ status, type = 'MO' }) => {
  let badgeStyle = 'bg-slate-100 text-slate-700 border-slate-200';

  if (type === 'MO') {
    switch (status) {
      case 'PLANNED':
        badgeStyle = 'bg-slate-100 text-slate-700 border-slate-200';
        break;
      case 'IN_PROGRESS':
        badgeStyle = 'bg-amber-50 text-amber-700 border-amber-200';
        break;
      case 'DONE':
        badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200';
        break;
      case 'CANCELED':
        badgeStyle = 'bg-rose-50 text-rose-700 border-rose-200';
        break;
      default:
        break;
    }
  } else if (type === 'WO') {
    switch (status) {
      case 'PENDING':
        badgeStyle = 'bg-slate-100 text-slate-700 border-slate-200';
        break;
      case 'STARTED':
        badgeStyle = 'bg-amber-50 text-amber-700 border-amber-200';
        break;
      case 'PAUSED':
        badgeStyle = 'bg-purple-50 text-purple-700 border-purple-200';
        break;
      case 'COMPLETED':
        badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200';
        break;
      default:
        break;
    }
  } else if (type === 'AVAILABILITY') {
    switch (status) {
      case 'AVAILABLE':
        badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200';
        break;
      case 'PARTIAL':
        badgeStyle = 'bg-amber-50 text-amber-700 border-amber-200';
        break;
      case 'UNAVAILABLE':
        badgeStyle = 'bg-rose-50 text-rose-700 border-rose-200';
        break;
      default:
        break;
    }
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${badgeStyle}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-80"></span>
      {status ? status.replace('_', ' ') : 'UNKNOWN'}
    </span>
  );
};

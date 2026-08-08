import React from 'react';
import { Loader } from './Loader';
import { Database } from 'lucide-react';

export const DataTable = ({ columns, data, isLoading, emptyMessage = 'No records found' }) => {
  if (isLoading) {
    return (
      <div className="p-12 text-center bg-white border border-slate-200 rounded-xl shadow-xs">
        <Loader size="md" message="Loading records..." />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="p-12 text-center bg-white border border-slate-200 rounded-xl shadow-xs flex flex-col items-center">
        <div className="p-3 rounded-full bg-slate-100 border border-slate-200 text-slate-400 mb-3">
          <Database className="w-6 h-6" />
        </div>
        <p className="text-slate-700 font-semibold text-sm">{emptyMessage}</p>
        <p className="text-slate-500 text-xs mt-1">Try adjusting your filters or search terms.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-semibold uppercase tracking-wider">
              {columns.map((col, idx) => (
                <th key={idx} className="py-3 px-4 font-semibold">
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
            {data.map((row, rowIdx) => (
              <tr
                key={row.id || rowIdx}
                className="hover:bg-slate-50/80 transition-colors"
              >
                {columns.map((col, colIdx) => (
                  <td key={colIdx} className="py-3 px-4">
                    {col.cell ? col.cell(row) : row[col.accessorKey]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

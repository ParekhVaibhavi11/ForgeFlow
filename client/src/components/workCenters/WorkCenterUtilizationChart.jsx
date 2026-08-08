import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';

export const WorkCenterUtilizationChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <p className="text-xs text-slate-400 text-center py-8 italic">No utilization data calculated yet.</p>;
  }

  const getBarColor = (percentage) => {
    if (percentage > 85) return '#ef4444'; // Red
    if (percentage > 50) return '#f59e0b'; // Amber
    return '#10b981'; // Green
  };

  return (
    <div className="w-full h-60">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="code" stroke="#64748b" fontSize={11} tickLine={false} />
          <YAxis stroke="#64748b" fontSize={11} unit="%" domain={[0, 100]} />
          <Tooltip
            contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}
            itemStyle={{ color: '#047857' }}
            formatter={(value) => [`${value}%`, 'Utilization']}
          />
          <Bar dataKey="utilizationPercentage" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getBarColor(entry.utilizationPercentage)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

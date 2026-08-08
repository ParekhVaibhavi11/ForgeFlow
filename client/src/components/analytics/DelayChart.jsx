import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export const DelayChart = ({ data }) => {
  if (!data) return null;

  const chartData = [
    { name: 'Completed On-Time', value: data.onTime || 0, color: '#10b981' },
    { name: 'On-Track (Active)', value: data.onTrack || 0, color: '#3b82f6' },
    { name: 'Completed Delayed', value: data.completedDelayed || 0, color: '#f59e0b' },
    { name: 'Currently Overdue', value: data.currentlyOverdue || 0, color: '#ef4444' }
  ].filter(item => item.value > 0);

  if (chartData.length === 0) {
    return <p className="text-xs text-slate-400 text-center py-12 italic">No order delay data recorded.</p>;
  }

  return (
    <div className="w-full h-60 flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip
            contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}
          />
          <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
          <Pie
            data={chartData}
            cx="50%"
            cy="45%"
            innerRadius={50}
            outerRadius={75}
            paddingAngle={3}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

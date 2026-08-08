import React, { useState, useEffect } from 'react';
import { woApi, reportsApi } from '../../api/domainApis';
import { useAuthStore } from '../../store/authStore';
import { Loader } from '../common/Loader';
import { StatusBadge } from '../common/StatusBadge';
import { formatDuration } from '../../utils/formatters';
import toast from 'react-hot-toast';
import { FileSpreadsheet, FileText, Clock, CheckCircle2 } from 'lucide-react';

export const MyReports = () => {
  const { user } = useAuthStore();
  const [workOrders, setWorkOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyWorkLog();
  }, []);

  const fetchMyWorkLog = async () => {
    setLoading(true);
    try {
      const res = await woApi.list({ assignedOperatorId: user.id });
      if (res.success) {
        setWorkOrders(res.data);
      }
    } catch (err) {
      toast.error('Failed to load personal work logs');
    } finally {
      setLoading(false);
    }
  };

  const totalMinutesLogged = workOrders.reduce((sum, w) => sum + (w.actualDurationMinutes || 0), 0);
  const completedCount = workOrders.filter(w => w.status === 'COMPLETED').length;

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header & Export Actions */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{user?.name}'s Work Log</h2>
          <p className="text-xs text-slate-500">Execution log of shopfloor operations assigned to you</p>
        </div>

        <div className="flex items-center space-x-2">
          <a
            href={reportsApi.exportMyWorkLog('excel')}
            download
            className="px-3.5 py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-semibold text-xs transition-colors flex items-center space-x-1.5 shadow-xs"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel</span>
          </a>
          <a
            href={reportsApi.exportMyWorkLog('pdf')}
            download
            className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-semibold text-xs transition-colors flex items-center space-x-1.5 shadow-xs"
          >
            <FileText className="w-4 h-4" />
            <span>Export PDF</span>
          </a>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Work Duration</span>
            <p className="text-2xl font-bold text-slate-900 mt-1">{formatDuration(totalMinutesLogged)}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Completed Operations</span>
            <p className="text-2xl font-bold text-emerald-700 mt-1">{completedCount} <span className="text-xs text-slate-500 font-normal">/ {workOrders.length}</span></p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Logs Table */}
      {loading ? (
        <Loader message="Loading personal work log..." />
      ) : workOrders.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border border-slate-200 text-center">
          <p className="text-slate-500 text-xs">No Work Orders currently assigned to your account.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase border-b border-slate-200">
                <tr>
                  <th className="p-3">MO Number</th>
                  <th className="p-3">Operation Name</th>
                  <th className="p-3">Work Center</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Planned Min</th>
                  <th className="p-3">Actual Logged</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {workOrders.map((wo) => (
                  <tr key={wo.id} className="hover:bg-slate-50/80">
                    <td className="p-3 font-mono font-bold text-emerald-700">{wo.mo?.orderNumber}</td>
                    <td className="p-3 font-semibold text-slate-900">{wo.operationName}</td>
                    <td className="p-3 text-slate-500">{wo.workCenter?.name}</td>
                    <td className="p-3"><StatusBadge status={wo.status} type="WO" /></td>
                    <td className="p-3 font-mono text-slate-500">{formatDuration(wo.plannedDurationMinutes)}</td>
                    <td className="p-3 font-mono font-bold text-emerald-700">{formatDuration(wo.actualDurationMinutes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

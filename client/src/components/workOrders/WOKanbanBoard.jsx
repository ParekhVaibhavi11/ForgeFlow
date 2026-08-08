import React, { useState, useEffect } from 'react';
import { woApi } from '../../api/domainApis';
import { StatusBadge } from '../common/StatusBadge';
import { Loader } from '../common/Loader';
import { formatDuration } from '../../utils/formatters';
import toast from 'react-hot-toast';
import { Play, Pause, CheckCircle2, MessageSquare, User, Building2, RotateCw } from 'lucide-react';
import { WOCommentThread } from './WOCommentThread';

export const WOKanbanBoard = () => {
  const [workOrders, setWorkOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWOForComments, setSelectedWOForComments] = useState(null);

  useEffect(() => {
    fetchWorkOrders();
  }, []);

  const fetchWorkOrders = async () => {
    setLoading(true);
    try {
      const res = await woApi.list();
      if (res.success) {
        setWorkOrders(res.data);
      }
    } catch (err) {
      toast.error('Failed to load Work Orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (woId, newStatus) => {
    try {
      const res = await woApi.updateStatus(woId, { status: newStatus });
      if (res.success) {
        toast.success(res.message);
        fetchWorkOrders();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  if (loading) {
    return <Loader message="Building shopfloor Kanban columns..." />;
  }

  const columns = [
    { id: 'PENDING', title: 'Pending Operations', color: 'border-slate-300 bg-slate-100/70' },
    { id: 'STARTED', title: 'In Progress (Started)', color: 'border-amber-300 bg-amber-50/50' },
    { id: 'PAUSED', title: 'Paused / Delayed', color: 'border-purple-300 bg-purple-50/50' },
    { id: 'COMPLETED', title: 'Completed Output', color: 'border-emerald-300 bg-emerald-50/50' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Work Orders Kanban Board</h1>
          <p className="text-xs text-slate-500">Track and execute shopfloor operations in real time</p>
        </div>
        <button
          onClick={fetchWorkOrders}
          className="px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors flex items-center shadow-xs self-start"
        >
          <RotateCw className="w-3.5 h-3.5 mr-1.5 text-slate-500" /> Refresh Board
        </button>
      </div>

      {/* 4-Column Kanban Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {columns.map((col) => {
          const colWOs = workOrders.filter((w) => w.status === col.id);

          return (
            <div
              key={col.id}
              className={`p-4 rounded-xl border ${col.color} min-h-[500px] flex flex-col`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
                <span className="font-bold text-xs uppercase tracking-wider text-slate-700">{col.title}</span>
                <span className="w-5 h-5 rounded-full bg-white border border-slate-300 text-xs font-mono font-bold flex items-center justify-center text-slate-700">
                  {colWOs.length}
                </span>
              </div>

              {/* Cards */}
              <div className="flex-1 space-y-3 overflow-y-auto pr-0.5">
                {colWOs.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-12 italic">No operations</p>
                ) : (
                  colWOs.map((wo) => (
                    <div
                      key={wo.id}
                      className="p-4 rounded-lg bg-white border border-slate-200 hover:border-slate-300 transition-all shadow-xs space-y-3"
                    >
                      {/* MO Number & Sequence */}
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-emerald-700">
                          {wo.mo?.orderNumber || 'MO-NEW'}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">
                          Seq #{wo.sequence}
                        </span>
                      </div>

                      {/* Operation Name */}
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 leading-tight">{wo.operationName}</h4>
                        <p className="text-[11px] text-slate-500 flex items-center mt-1">
                          <Building2 className="w-3.5 h-3.5 mr-1 text-slate-400" />
                          {wo.workCenter?.name}
                        </p>
                      </div>

                      {/* Timers */}
                      <div className="p-2.5 rounded bg-slate-50 border border-slate-200 text-xs space-y-1">
                        <p className="text-slate-700 font-medium truncate text-[11px]">
                          Target: {wo.mo?.product?.name}
                        </p>
                        <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-1 border-t border-slate-200">
                          <span>Est: {formatDuration(wo.plannedDurationMinutes)}</span>
                          <span className="text-emerald-700 font-bold">Logged: {formatDuration(wo.actualDurationMinutes)}</span>
                        </div>
                      </div>

                      {/* Operator Info */}
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center text-xs text-slate-600">
                          <User className="w-3.5 h-3.5 mr-1 text-slate-400" />
                          <span className="truncate max-w-[120px] text-[11px]">{wo.assignedOperator?.name || 'Unassigned'}</span>
                        </div>

                        <button
                          onClick={() => setSelectedWOForComments(wo)}
                          className="p-1 rounded text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors flex items-center text-xs"
                          title="View Comments & Issues"
                        >
                          <MessageSquare className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                          <span className="text-[11px] font-semibold">{wo.comments?.length || 0}</span>
                        </button>
                      </div>

                      {/* Action Buttons */}
                      <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5">
                        {wo.status === 'PENDING' && (
                          <button
                            onClick={() => handleStatusChange(wo.id, 'STARTED')}
                            className="w-full py-1.5 px-3 rounded bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition-colors flex items-center justify-center space-x-1"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Start Work</span>
                          </button>
                        )}

                        {wo.status === 'STARTED' && (
                          <>
                            <button
                              onClick={() => handleStatusChange(wo.id, 'PAUSED')}
                              className="flex-1 py-1.5 px-2 rounded bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-semibold text-xs transition-colors flex items-center justify-center space-x-1"
                            >
                              <Pause className="w-3.5 h-3.5" />
                              <span>Pause</span>
                            </button>
                            <button
                              onClick={() => handleStatusChange(wo.id, 'COMPLETED')}
                              className="flex-1 py-1.5 px-2 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors flex items-center justify-center space-x-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Complete</span>
                            </button>
                          </>
                        )}

                        {wo.status === 'PAUSED' && (
                          <button
                            onClick={() => handleStatusChange(wo.id, 'STARTED')}
                            className="w-full py-1.5 px-3 rounded bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition-colors flex items-center justify-center space-x-1"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Resume</span>
                          </button>
                        )}

                        {wo.status === 'COMPLETED' && (
                          <span className="w-full py-1 text-center text-xs font-semibold text-emerald-700 flex items-center justify-center">
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Completed
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Comments Drawer */}
      {selectedWOForComments && (
        <WOCommentThread
          workOrder={selectedWOForComments}
          onClose={() => setSelectedWOForComments(null)}
          onCommentAdded={fetchWorkOrders}
        />
      )}
    </div>
  );
};

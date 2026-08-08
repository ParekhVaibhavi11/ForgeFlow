import React, { useState, useEffect } from 'react';
import { moApi } from '../../api/domainApis';
import { StatusBadge } from '../common/StatusBadge';
import { Loader } from '../common/Loader';
import { formatDuration } from '../../utils/formatters';
import toast from 'react-hot-toast';
import { Package, Clock, Layers, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MODetail = ({ moId, onStateUpdate }) => {
  const [mo, setMo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMODetails();
  }, [moId]);

  const fetchMODetails = async () => {
    setLoading(true);
    try {
      const res = await moApi.getById(moId);
      if (res.success) {
        setMo(res.data);
      }
    } catch (err) {
      toast.error('Failed to load Manufacturing Order details');
    } finally {
      setLoading(false);
    }
  };

  const handleStateChange = async (newState) => {
    try {
      const res = await moApi.updateState(moId, newState);
      if (res.success) {
        toast.success(`MO state updated to ${newState}`);
        fetchMODetails();
        if (onStateUpdate) onStateUpdate();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update state');
    }
  };

  if (loading) {
    return <Loader message="Fetching order details..." />;
  }

  if (!mo) {
    return <p className="text-slate-500 text-center py-8 text-xs">Order details not found.</p>;
  }

  return (
    <div className="space-y-6 text-slate-900">
      {/* Top Header Card */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">{mo.orderNumber}</h2>
            <StatusBadge status={mo.state} type="MO" />
            <StatusBadge status={mo.availabilityStatus} type="AVAILABILITY" />
          </div>
          <p className="text-xs text-slate-600 mt-1 flex items-center">
            <Package className="w-3.5 h-3.5 mr-1 text-slate-400" />
            Producing <span className="font-bold text-slate-900 mx-1">{mo.quantity} {mo.product?.unit}</span> of {mo.product?.name} ({mo.product?.sku})
          </p>
        </div>

        {/* State Transition Actions */}
        <div className="flex items-center space-x-2">
          {mo.state === 'PLANNED' && (
            <button
              onClick={() => handleStateChange('IN_PROGRESS')}
              className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs transition-colors"
            >
              Start Production (In Progress)
            </button>
          )}

          {mo.state === 'IN_PROGRESS' && (
            <button
              onClick={() => handleStateChange('DONE')}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors"
            >
              Mark Done
            </button>
          )}

          {mo.state !== 'CANCELED' && mo.state !== 'DONE' && (
            <button
              onClick={() => handleStateChange('CANCELED')}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-200 text-xs font-semibold transition-colors"
            >
              Cancel Order
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
          <span>Overall Production Progress</span>
          <span className="text-emerald-700 font-mono font-bold">{mo.progressPercent}% Completed</span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
          <div
            className="h-full bg-emerald-600 transition-all duration-300 rounded-full"
            style={{ width: `${mo.progressPercent}%` }}
          ></div>
        </div>
      </div>

      {/* Grid: BOM Components & Work Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: BOM Requirements */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
            <Layers className="w-4 h-4 mr-1.5 text-slate-500" />
            BOM Components ({mo.bom?.name || 'Recipe'})
          </h3>

          <div className="space-y-2">
            {mo.componentsAvailability?.map((c, idx) => (
              <div
                key={idx}
                className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-xs text-slate-900">{c.name}</p>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Required: {c.totalRequired} {c.unit}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-mono font-bold text-slate-700">
                    Stock: {c.currentStock} {c.unit}
                  </p>
                  {c.isSufficient ? (
                    <span className="inline-flex items-center text-[10px] text-emerald-700 font-semibold mt-0.5">
                      <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" /> Sufficient
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-[10px] text-rose-700 font-semibold mt-0.5">
                      <AlertTriangle className="w-3 h-3 mr-1 text-rose-600" /> Deficit (-{c.totalRequired - c.currentStock})
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Work Orders */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
              <Clock className="w-4 h-4 mr-1.5 text-slate-500" />
              Work Orders Sequence ({mo.workOrders?.length || 0})
            </h3>
            <Link to="/work-orders" className="text-xs text-emerald-700 hover:underline flex items-center font-medium">
              Kanban Board <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>

          <div className="space-y-2">
            {mo.workOrders?.map((wo) => (
              <div
                key={wo.id}
                className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between"
              >
                <div className="flex items-center space-x-2.5">
                  <span className="w-5 h-5 rounded-full bg-white border border-slate-300 text-xs font-mono font-bold flex items-center justify-center text-slate-700">
                    {wo.sequence}
                  </span>
                  <div>
                    <p className="font-semibold text-xs text-slate-900">{wo.operationName}</p>
                    <p className="text-[11px] text-slate-500">
                      Station: {wo.workCenter?.name}
                    </p>
                  </div>
                </div>
                <StatusBadge status={wo.status} type="WO" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

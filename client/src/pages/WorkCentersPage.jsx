import React, { useState, useEffect } from 'react';
import { workCenterApi } from '../api/domainApis';
import { WorkCenterUtilizationChart } from '../components/workCenters/WorkCenterUtilizationChart';
import { Modal } from '../components/common/Modal';
import { WorkCenterForm } from '../components/workCenters/WorkCenterForm';
import { Loader } from '../components/common/Loader';
import toast from 'react-hot-toast';
import { Building2, DollarSign, Clock, MapPin, Plus, Activity } from 'lucide-react';

export const WorkCentersPage = () => {
  const [workCenters, setWorkCenters] = useState([]);
  const [utilizationData, setUtilizationData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedWC, setSelectedWC] = useState(null);

  useEffect(() => {
    fetchWorkCentersData();
  }, []);

  const fetchWorkCentersData = async () => {
    setLoading(true);
    try {
      const [listRes, utilRes] = await Promise.all([
        workCenterApi.list(),
        workCenterApi.getUtilization()
      ]);

      if (listRes.success) setWorkCenters(listRes.data);
      if (utilRes.success) setUtilizationData(utilRes.data);
    } catch (err) {
      toast.error('Failed to load Work Center data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-slate-900">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Work Centers</h1>
          <p className="text-xs text-slate-500">Workstation configurations, hourly costs, and daily utilization</p>
        </div>

        <button
          onClick={() => {
            setSelectedWC(null);
            setIsModalOpen(true);
          }}
          className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center space-x-1.5 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>New Work Center</span>
        </button>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
          <Activity className="w-4 h-4 mr-1.5 text-emerald-600" />
          Shopfloor Resource Utilization (% Capacity Logged)
        </h3>
        <WorkCenterUtilizationChart data={utilizationData} />
      </div>

      {loading ? (
        <Loader message="Loading workstation data..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {workCenters.map((wc) => {
            const util = utilizationData.find(u => u.id === wc.id);

            return (
              <div
                key={wc.id}
                className="bg-white p-5 rounded-xl border border-slate-200 hover:border-slate-300 transition-all space-y-3.5 shadow-xs"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900 leading-snug">{wc.name}</h3>
                    <span className="text-xs font-mono text-emerald-700 font-semibold">{wc.code}</span>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedWC(wc);
                      setIsModalOpen(true);
                    }}
                    className="text-xs text-slate-500 hover:text-slate-900 font-medium hover:underline"
                  >
                    Edit
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded bg-slate-50 border border-slate-200">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Cost / Hour</span>
                    <p className="font-mono font-bold text-slate-800 flex items-center mt-0.5">
                      <DollarSign className="w-3.5 h-3.5 mr-0.5 text-slate-500" />
                      {wc.costPerHour} / hr
                    </p>
                  </div>

                  <div className="p-2 rounded bg-slate-50 border border-slate-200">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Daily Capacity</span>
                    <p className="font-mono font-bold text-slate-800 flex items-center mt-0.5">
                      <Clock className="w-3.5 h-3.5 mr-1 text-slate-500" />
                      {wc.capacityPerDay} min
                    </p>
                  </div>
                </div>

                {wc.location && (
                  <p className="text-xs text-slate-500 flex items-center">
                    <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400" /> Location: {wc.location}
                  </p>
                )}

                {util && (
                  <div className="pt-2 border-t border-slate-100">
                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                      <span>Logged Load</span>
                      <span className="font-mono text-emerald-700">{util.utilizationPercentage}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                      <div
                        className="h-full bg-emerald-600 rounded-full"
                        style={{ width: `${util.utilizationPercentage}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedWC ? 'Edit Work Center' : 'New Work Center'}
      >
        <WorkCenterForm
          existingWC={selectedWC}
          onSuccess={fetchWorkCentersData}
          onClose={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

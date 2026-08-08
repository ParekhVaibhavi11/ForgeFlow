import React, { useState, useEffect } from 'react';
import { analyticsApi, workCenterApi } from '../api/domainApis';
import { ThroughputChart } from '../components/analytics/ThroughputChart';
import { DelayChart } from '../components/analytics/DelayChart';
import { WorkCenterUtilizationChart } from '../components/workCenters/WorkCenterUtilizationChart';
import { Loader } from '../components/common/Loader';
import toast from 'react-hot-toast';
import { BarChart3, LineChart as LineIcon, PieChart as PieIcon, Activity } from 'lucide-react';

export const AnalyticsPage = () => {
  const [throughput, setThroughput] = useState([]);
  const [delays, setDelays] = useState(null);
  const [utilization, setUtilization] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      const [tpRes, delayRes, utilRes] = await Promise.all([
        analyticsApi.getThroughput(),
        analyticsApi.getDelays(),
        workCenterApi.getUtilization()
      ]);

      if (tpRes.success) setThroughput(tpRes.data);
      if (delayRes.success) setDelays(delayRes.data);
      if (utilRes.success) setUtilization(utilRes.data);
    } catch (err) {
      toast.error('Failed to load analytics dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Aggregating production throughput & utilization analytics..." />;
  }

  return (
    <div className="space-y-6 text-slate-900">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Analytics & Insights</h1>
        <p className="text-xs text-slate-500">Real-time aggregated production throughput, schedules, and capacity utilization</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
              <LineIcon className="w-4 h-4 mr-1.5 text-emerald-600" />
              Production Throughput (Units Completed / Day)
            </h3>
          </div>
          <ThroughputChart data={throughput} />
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
              <PieIcon className="w-4 h-4 mr-1.5 text-amber-600" />
              Manufacturing Order Schedule & Delay Breakdown
            </h3>
          </div>
          <DelayChart data={delays} />
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
          <Activity className="w-4 h-4 mr-1.5 text-emerald-600" />
          Work Center Resource Utilization Rates (%)
        </h3>
        <WorkCenterUtilizationChart data={utilization} />
      </div>
    </div>
  );
};

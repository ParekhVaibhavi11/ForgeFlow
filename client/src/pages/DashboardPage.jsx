import React, { useState, useEffect } from 'react';
import { moApi, reportsApi } from '../api/domainApis';
import { KPICard } from '../components/common/KPICard';
import { StatusBadge } from '../components/common/StatusBadge';
import { DataTable } from '../components/common/DataTable';
import { FilterBar } from '../components/common/FilterBar';
import { Modal } from '../components/common/Modal';
import { MOForm } from '../components/manufacturingOrders/MOForm';
import { MODetail } from '../components/manufacturingOrders/MODetail';
import { formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';
import { Factory, CheckCircle2, Clock, AlertTriangle, Plus, Eye, FileSpreadsheet, FileText } from 'lucide-react';

export const DashboardPage = () => {
  const [mos, setMos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedMOId, setSelectedMOId] = useState(null);

  useEffect(() => {
    fetchMOs();
  }, [stateFilter]);

  const fetchMOs = async () => {
    setLoading(true);
    try {
      const res = await moApi.list({ state: stateFilter });
      if (res.success) {
        setMos(res.data);
      }
    } catch (err) {
      toast.error('Failed to load Manufacturing Orders');
    } finally {
      setLoading(false);
    }
  };

  const filteredMOs = mos.filter((m) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.orderNumber.toLowerCase().includes(q) ||
      m.product?.name?.toLowerCase().includes(q) ||
      m.product?.sku?.toLowerCase().includes(q)
    );
  });

  const totalCount = mos.length;
  const completedCount = mos.filter((m) => m.state === 'DONE').length;
  const inProgressCount = mos.filter((m) => m.state === 'IN_PROGRESS').length;
  const delayedCount = mos.filter((m) => m.isDelayed).length;

  const columns = [
    {
      header: 'Order Number',
      accessorKey: 'orderNumber',
      cell: (row) => (
        <button
          onClick={() => setSelectedMOId(row.id)}
          className="font-mono font-bold text-emerald-700 hover:text-emerald-800 hover:underline"
        >
          {row.orderNumber}
        </button>
      )
    },
    {
      header: 'Product',
      accessorKey: 'product',
      cell: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.product?.name}</p>
          <p className="text-[11px] text-slate-500 font-mono">{row.product?.sku}</p>
        </div>
      )
    },
    {
      header: 'Quantity',
      accessorKey: 'quantity',
      cell: (row) => (
        <span className="font-mono font-bold text-slate-800">
          {row.quantity} {row.product?.unit}
        </span>
      )
    },
    {
      header: 'State',
      accessorKey: 'state',
      cell: (row) => <StatusBadge status={row.state} type="MO" />
    },
    {
      header: 'Components Availability',
      accessorKey: 'availabilityStatus',
      cell: (row) => <StatusBadge status={row.availabilityStatus} type="AVAILABILITY" />
    },
    {
      header: 'Deadline',
      accessorKey: 'deadline',
      cell: (row) => (
        <span className={`text-xs font-mono ${row.isDelayed ? 'text-rose-600 font-bold' : 'text-slate-600'}`}>
          {formatDate(row.deadline)} {row.isDelayed && '(Overdue)'}
        </span>
      )
    },
    {
      header: 'Progress',
      accessorKey: 'progressPercent',
      cell: (row) => (
        <div className="w-24">
          <div className="flex justify-between text-[10px] font-mono text-slate-500 mb-1">
            <span>{row.progressPercent}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
            <div
              className="h-full bg-emerald-600 rounded-full"
              style={{ width: `${row.progressPercent}%` }}
            ></div>
          </div>
        </div>
      )
    },
    {
      header: 'Actions',
      cell: (row) => (
        <button
          onClick={() => setSelectedMOId(row.id)}
          className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          title="Inspect Order Details"
        >
          <Eye className="w-4 h-4" />
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6 text-slate-900">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Manufacturing Orders</h1>
          <p className="text-xs text-slate-500">Live production order status, availability, and execution progress</p>
        </div>

        <div className="flex items-center space-x-2">
          <a
            href={reportsApi.exportMOs('excel')}
            download
            className="px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors flex items-center space-x-1 shadow-xs"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span className="hidden sm:inline">Export Excel</span>
          </a>
          <a
            href={reportsApi.exportMOs('pdf')}
            download
            className="px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors flex items-center space-x-1 shadow-xs"
          >
            <FileText className="w-4 h-4 text-rose-600" />
            <span className="hidden sm:inline">Export PDF</span>
          </a>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>New Order</span>
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Total Orders" value={totalCount} icon={Factory} color="brand" subtitle="Registered MOs" />
        <KPICard title="In Progress" value={inProgressCount} icon={Clock} color="amber" subtitle="Active on shopfloor" />
        <KPICard title="Completed" value={completedCount} icon={CheckCircle2} color="emerald" subtitle="Stock updated" />
        <KPICard title="Overdue Orders" value={delayedCount} icon={AlertTriangle} color="rose" subtitle="Passed deadline" />
      </div>

      {/* Filter Bar */}
      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={stateFilter}
        onStatusChange={setStateFilter}
        statusOptions={[
          { label: 'Planned', value: 'PLANNED' },
          { label: 'In Progress', value: 'IN_PROGRESS' },
          { label: 'Done', value: 'DONE' },
          { label: 'Canceled', value: 'CANCELED' }
        ]}
        onReset={() => {
          setSearchQuery('');
          setStateFilter('');
        }}
      />

      {/* Table */}
      <DataTable
        columns={columns}
        data={filteredMOs}
        isLoading={loading}
        emptyMessage="No Manufacturing Orders match your filter parameters."
      />

      {/* Modals */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create Manufacturing Order"
      >
        <MOForm
          onSuccess={fetchMOs}
          onClose={() => setIsCreateModalOpen(false)}
        />
      </Modal>

      {selectedMOId && (
        <Modal
          isOpen={!!selectedMOId}
          onClose={() => setSelectedMOId(null)}
          title="Manufacturing Order Details"
          maxWidth="max-w-4xl"
        >
          <MODetail
            moId={selectedMOId}
            onStateUpdate={fetchMOs}
          />
        </Modal>
      )}
    </div>
  );
};

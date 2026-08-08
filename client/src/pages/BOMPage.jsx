import React, { useState, useEffect } from 'react';
import { bomApi } from '../api/domainApis';
import { Modal } from '../components/common/Modal';
import { BOMForm } from '../components/bom/BOMForm';
import { Loader } from '../components/common/Loader';
import toast from 'react-hot-toast';
import { Plus, CheckCircle2, Package, Building2 } from 'lucide-react';

export const BOMPage = () => {
  const [boms, setBoms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchBOMs();
  }, []);

  const fetchBOMs = async () => {
    setLoading(true);
    try {
      const res = await bomApi.list();
      if (res.success) {
        setBoms(res.data);
      }
    } catch (err) {
      toast.error('Failed to load BOMs');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (id) => {
    try {
      const res = await bomApi.toggleActive(id);
      if (res.success) {
        toast.success(res.message);
        fetchBOMs();
      }
    } catch (err) {
      toast.error('Failed to toggle active BOM');
    }
  };

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Bills of Materials (BOM)</h1>
          <p className="text-xs text-slate-500">Define raw material recipes and work center operation sequences</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center space-x-1.5 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>New BOM Recipe</span>
        </button>
      </div>

      {loading ? (
        <Loader message="Loading BOM recipes..." />
      ) : boms.length === 0 ? (
        <div className="bg-white p-12 rounded-xl border border-slate-200 text-center">
          <p className="text-slate-500 text-xs">No Bills of Materials defined yet. Create your first BOM recipe!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {boms.map((bom) => (
            <div
              key={bom.id}
              className="bg-white p-5 rounded-xl border border-slate-200 space-y-4 shadow-xs"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div className="flex items-center space-x-3">
                  <h3 className="font-bold text-base text-slate-900">{bom.name}</h3>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-emerald-700 border border-slate-200">
                    {bom.version}
                  </span>
                  {bom.isActive ? (
                    <span className="inline-flex items-center text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Active BOM
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400 font-mono">Inactive Version</span>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-xs text-slate-500 font-medium">Target Product: <strong className="text-slate-900">{bom.product?.name}</strong></span>
                  <button
                    onClick={() => handleToggleActive(bom.id)}
                    className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors"
                  >
                    {bom.isActive ? 'Deactivate' : 'Set Active'}
                  </button>
                </div>
              </div>

              {/* Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Components */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
                    <Package className="w-3.5 h-3.5 mr-1 text-slate-500" /> Required Components ({bom.components?.length || 0})
                  </h4>
                  <div className="space-y-1.5">
                    {bom.components?.map((c) => (
                      <div key={c.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800">{c.componentProduct?.name}</span>
                        <span className="font-mono font-bold text-emerald-700">{c.quantityRequired} {c.unit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Operations */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
                    <Building2 className="w-3.5 h-3.5 mr-1 text-slate-500" /> Operation Sequence ({bom.operations?.length || 0})
                  </h4>
                  <div className="space-y-1.5">
                    {bom.operations?.map((op) => (
                      <div key={op.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                        <div className="flex items-center space-x-2">
                          <span className="w-5 h-5 rounded-full bg-white border border-slate-300 text-[11px] font-mono font-bold text-slate-700 flex items-center justify-center">
                            {op.sequence}
                          </span>
                          <span className="font-semibold text-slate-800">{op.operationName}</span>
                        </div>
                        <span className="text-[11px] text-slate-500 font-mono">
                          {op.workCenter?.name} ({op.expectedDurationMinutes} min)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Bill of Materials (BOM)"
        maxWidth="max-w-3xl"
      >
        <BOMForm
          onSuccess={fetchBOMs}
          onClose={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

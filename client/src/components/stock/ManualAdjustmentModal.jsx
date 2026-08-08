import React, { useState } from 'react';
import { stockApi } from '../../api/domainApis';
import toast from 'react-hot-toast';
import { Package, RefreshCw, FileText } from 'lucide-react';

export const ManualAdjustmentModal = ({ products, onSuccess, onClose }) => {
  const [productId, setProductId] = useState('');
  const [adjustmentQuantity, setAdjustmentQuantity] = useState('');
  const [reason, setReason] = useState('PHYSICAL_COUNT_ADJUSTMENT');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!productId || !adjustmentQuantity) {
      toast.error('Please select a product and enter an adjustment quantity.');
      return;
    }

    setLoading(true);
    try {
      const res = await stockApi.manualAdjust({
        productId,
        adjustmentQuantity: parseFloat(adjustmentQuantity),
        reason
      });

      if (res.success) {
        toast.success('Stock adjusted successfully');
        onSuccess();
        onClose();
      }
    } catch (err) {
      toast.error(err.message || 'Stock adjustment failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Select Product</label>
        <div className="relative">
          <Package className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors appearance-none"
          >
            <option value="">Select a product...</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.sku}) — Stock: {p.currentStock} {p.unit}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Adjustment Quantity (+ for addition, - for reduction)
        </label>
        <div className="relative">
          <RefreshCw className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="number"
            step="0.01"
            value={adjustmentQuantity}
            onChange={(e) => setAdjustmentQuantity(e.target.value)}
            placeholder="e.g. 50 or -10"
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Adjustment Reason / Notes</label>
        <div className="relative">
          <FileText className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Physical inventory count correction"
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
          />
        </div>
      </div>

      <div className="pt-4 flex justify-end space-x-2 border-t border-slate-200">
        <button
          type="button"
          onClick={onClose}
          className="px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-colors"
        >
          {loading ? 'Processing...' : 'Apply Stock Adjustment'}
        </button>
      </div>
    </form>
  );
};

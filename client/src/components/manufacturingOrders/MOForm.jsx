import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { stockApi, bomApi, moApi } from '../../api/domainApis';
import toast from 'react-hot-toast';
import { Package, Calendar, Layers, Plus } from 'lucide-react';

const moSchema = z.object({
  productId: z.string().min(1, 'Please select a target product'),
  bomId: z.string().optional(),
  quantity: z.coerce.number().min(1, 'Quantity must be at least 1'),
  deadline: z.string().min(1, 'Deadline date is required')
});

export const MOForm = ({ onSuccess, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [boms, setBoms] = useState([]);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(moSchema),
    defaultValues: {
      quantity: 1,
      deadline: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10)
    }
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await stockApi.listProducts();
      if (res.success) {
        setProducts(res.data.filter(p => p.type !== 'RAW_MATERIAL'));
      }
    } catch (err) {
      toast.error('Failed to load target products');
    }
  };

  const handleProductChange = async (e) => {
    const pId = e.target.value;
    setValue('productId', pId);
    setValue('bomId', '');

    if (pId) {
      try {
        const res = await bomApi.list({ productId: pId, isActive: 'true' });
        if (res.success && res.data.length > 0) {
          setBoms(res.data);
          setValue('bomId', res.data[0].id);
        } else {
          setBoms([]);
          toast.error('No active BOM recipe found for this product.');
        }
      } catch (err) {
        setBoms([]);
      }
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await moApi.create(data);
      if (res.success) {
        toast.success(`Manufacturing Order ${res.data.orderNumber} created`);
        onSuccess();
        onClose();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to create Manufacturing Order');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Target Product to Produce</label>
        <div className="relative">
          <Package className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <select
            onChange={handleProductChange}
            className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors appearance-none"
          >
            <option value="">Select a product...</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.sku}) — Stock: {p.currentStock} {p.unit}
              </option>
            ))}
          </select>
        </div>
        {errors.productId && <p className="text-xs text-rose-600 mt-1">{errors.productId.message}</p>}
      </div>

      {boms.length > 0 && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Active Bill of Materials (BOM)</label>
          <div className="relative">
            <Layers className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              {...register('bomId')}
              className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors appearance-none"
            >
              {boms.map(b => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.version}) — {b.operations?.length || 0} Work Operations
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Order Quantity</label>
          <input
            type="number"
            min={1}
            {...register('quantity')}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors font-mono"
          />
          {errors.quantity && <p className="text-xs text-rose-600 mt-1">{errors.quantity.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Production Deadline</label>
          <div className="relative">
            <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="date"
              {...register('deadline')}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
            />
          </div>
          {errors.deadline && <p className="text-xs text-rose-600 mt-1">{errors.deadline.message}</p>}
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
          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-colors flex items-center space-x-1.5 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          <span>{loading ? 'Creating Order...' : 'Create Order'}</span>
        </button>
      </div>
    </form>
  );
};

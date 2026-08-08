import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { stockApi } from '../../api/domainApis';
import toast from 'react-hot-toast';
import { Package, Tag, Layers } from 'lucide-react';

const productSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  sku: z.string().min(2, 'SKU must be at least 2 characters'),
  unit: z.string().min(1, 'Unit is required'),
  type: z.enum(['RAW_MATERIAL', 'SEMI_FINISHED', 'FINISHED_GOOD']),
  currentStock: z.coerce.number().min(0, 'Stock cannot be negative'),
  reorderLevel: z.coerce.number().min(0, 'Reorder level cannot be negative')
});

export const ProductForm = ({ onSuccess, onClose, existingProduct }) => {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: existingProduct || {
      name: '',
      sku: '',
      unit: 'pcs',
      type: 'RAW_MATERIAL',
      currentStock: 100,
      reorderLevel: 20
    }
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      if (existingProduct) {
        await stockApi.updateProduct(existingProduct.id, data);
        toast.success('Product updated successfully');
      } else {
        await stockApi.createProduct(data);
        toast.success('Product created successfully');
      }
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Product Name</label>
        <div className="relative">
          <Package className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            {...register('name')}
            placeholder="Steel Sheet 4mm"
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
          />
        </div>
        {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">SKU Code</label>
          <div className="relative">
            <Tag className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              {...register('sku')}
              placeholder="RAW-STEEL-001"
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
            />
          </div>
          {errors.sku && <p className="text-xs text-rose-600 mt-1">{errors.sku.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Unit of Measure</label>
          <input
            type="text"
            {...register('unit')}
            placeholder="pcs, sq.m, kg, sets"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
          />
          {errors.unit && <p className="text-xs text-rose-600 mt-1">{errors.unit.message}</p>}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Product Type</label>
        <div className="relative">
          <Layers className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <select
            {...register('type')}
            className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors appearance-none"
          >
            <option value="RAW_MATERIAL">Raw Material</option>
            <option value="SEMI_FINISHED">Semi-Finished Good</option>
            <option value="FINISHED_GOOD">Finished Good</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Stock Balance</label>
          <input
            type="number"
            step="0.01"
            disabled={!!existingProduct}
            {...register('currentStock')}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors font-mono disabled:opacity-50"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Reorder Level Threshold</label>
          <input
            type="number"
            step="0.01"
            {...register('reorderLevel')}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors font-mono"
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
          {loading ? 'Saving...' : 'Save Product'}
        </button>
      </div>
    </form>
  );
};

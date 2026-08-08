import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { workCenterApi } from '../../api/domainApis';
import toast from 'react-hot-toast';
import { Building2, DollarSign, Clock, MapPin } from 'lucide-react';

const wcSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  code: z.string().min(2, 'Code must be at least 2 characters'),
  costPerHour: z.coerce.number().min(0, 'Cost per hour cannot be negative'),
  capacityPerDay: z.coerce.number().min(60, 'Capacity must be at least 60 minutes'),
  location: z.string().optional()
});

export const WorkCenterForm = ({ onSuccess, onClose, existingWC }) => {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(wcSchema),
    defaultValues: existingWC || {
      name: '',
      code: '',
      costPerHour: 40,
      capacityPerDay: 480,
      location: ''
    }
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      if (existingWC) {
        await workCenterApi.update(existingWC.id, data);
        toast.success('Work Center updated');
      } else {
        await workCenterApi.create(data);
        toast.success('Work Center created');
      }
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to save Work Center');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Work Center Name</label>
        <div className="relative">
          <Building2 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            {...register('name')}
            placeholder="CNC Cutting Bay 1"
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
          />
        </div>
        {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Station Code (Unique)</label>
        <input
          type="text"
          {...register('code')}
          placeholder="WC-CUT-01"
          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
        />
        {errors.code && <p className="text-xs text-rose-600 mt-1">{errors.code.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Cost Per Hour ($)</label>
          <div className="relative">
            <DollarSign className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="number"
              step="0.01"
              {...register('costPerHour')}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Daily Capacity (Minutes)</label>
          <div className="relative">
            <Clock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="number"
              {...register('capacityPerDay')}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors font-mono"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Shopfloor Location</label>
        <div className="relative">
          <MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            {...register('location')}
            placeholder="Bay A1"
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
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
          {loading ? 'Saving...' : 'Save Work Center'}
        </button>
      </div>
    </form>
  );
};

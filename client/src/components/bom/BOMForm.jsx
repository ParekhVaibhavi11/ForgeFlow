import React, { useState, useEffect } from 'react';
import { stockApi, workCenterApi, bomApi } from '../../api/domainApis';
import toast from 'react-hot-toast';
import { Plus, Trash2, Package, Building2 } from 'lucide-react';

export const BOMForm = ({ onSuccess, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [workCenters, setWorkCenters] = useState([]);

  const [productId, setProductId] = useState('');
  const [name, setName] = useState('');
  const [version, setVersion] = useState('v1.0');
  const [quantityProduced, setQuantityProduced] = useState(1);
  const [isActive, setIsActive] = useState(true);

  const [components, setComponents] = useState([
    { componentProductId: '', quantityRequired: 1, unit: 'pcs' }
  ]);
  const [operations, setOperations] = useState([
    { workCenterId: '', operationName: 'Initial Fabrication & Assembly', sequence: 1, expectedDurationMinutes: 60 }
  ]);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [prodRes, wcRes] = await Promise.all([
        stockApi.listProducts(),
        workCenterApi.list()
      ]);

      if (prodRes.success) setProducts(prodRes.data);
      if (wcRes.success) setWorkCenters(wcRes.data);
    } catch (err) {
      toast.error('Failed to load master products or work centers');
    }
  };

  const addComponentRow = () => {
    setComponents([...components, { componentProductId: '', quantityRequired: 1, unit: 'pcs' }]);
  };
  const removeComponentRow = (index) => {
    setComponents(components.filter((_, idx) => idx !== index));
  };
  const updateComponentRow = (index, field, value) => {
    const updated = [...components];
    updated[index][field] = value;
    if (field === 'componentProductId') {
      const p = products.find(prod => prod.id === value);
      if (p) updated[index].unit = p.unit;
    }
    setComponents(updated);
  };

  const addOperationRow = () => {
    setOperations([
      ...operations,
      { workCenterId: '', operationName: '', sequence: operations.length + 1, expectedDurationMinutes: 60 }
    ]);
  };
  const removeOperationRow = (index) => {
    const updated = operations.filter((_, idx) => idx !== index).map((op, i) => ({ ...op, sequence: i + 1 }));
    setOperations(updated);
  };
  const updateOperationRow = (index, field, value) => {
    const updated = [...operations];
    updated[index][field] = value;
    setOperations(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!productId || !name) {
      toast.error('Please select a product and enter a BOM name.');
      return;
    }

    const invalidComponents = components.some(c => !c.componentProductId || c.quantityRequired <= 0);
    if (invalidComponents) {
      toast.error('Please complete all component rows with valid quantities.');
      return;
    }

    const invalidOperations = operations.some(o => !o.workCenterId || !o.operationName);
    if (invalidOperations) {
      toast.error('Please complete all operation rows with work centers.');
      return;
    }

    setLoading(true);
    try {
      const res = await bomApi.create({
        productId,
        name,
        version,
        quantityProduced: parseFloat(quantityProduced),
        isActive,
        components,
        operations
      });

      if (res.success) {
        toast.success(`BOM recipe created successfully`);
        onSuccess();
        onClose();
      }
    } catch (err) {
      toast.error(err.message || 'Failed to create BOM');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-h-[75vh] overflow-y-auto pr-1 text-slate-900">
      {/* Basic Metadata */}
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Target Product to Produce</label>
          <select
            value={productId}
            onChange={(e) => {
              setProductId(e.target.value);
              const p = products.find(prod => prod.id === e.target.value);
              if (p && !name) setName(`${p.name} Recipe`);
            }}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
          >
            <option value="">Select Finished or Semi-Finished Product...</option>
            {products.filter(p => p.type !== 'RAW_MATERIAL').map(p => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.sku})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">BOM Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Standard Conveyor Assembly Recipe"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Version</label>
            <input
              type="text"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div className="flex items-center space-x-2 pt-1">
          <input
            type="checkbox"
            id="isActive"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="w-4 h-4 rounded bg-slate-50 border-slate-300 text-emerald-600 focus:ring-emerald-500"
          />
          <label htmlFor="isActive" className="text-xs text-slate-700 font-semibold cursor-pointer">
            Set as Active BOM for this product (Deactivates existing active versions)
          </label>
        </div>
      </div>

      {/* Components Section */}
      <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
            <Package className="w-4 h-4 mr-1 text-slate-500" /> Required Components
          </h4>
          <button
            type="button"
            onClick={addComponentRow}
            className="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold flex items-center transition-colors"
          >
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Component
          </button>
        </div>

        {components.map((comp, idx) => (
          <div key={idx} className="flex items-center space-x-2">
            <select
              value={comp.componentProductId}
              onChange={(e) => updateComponentRow(idx, 'componentProductId', e.target.value)}
              className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              <option value="">Select Raw Material / Component...</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku}) — Stock: {p.currentStock} {p.unit}
                </option>
              ))}
            </select>

            <input
              type="number"
              step="0.01"
              min="0.01"
              value={comp.quantityRequired}
              onChange={(e) => updateComponentRow(idx, 'quantityRequired', parseFloat(e.target.value))}
              placeholder="Qty"
              className="w-24 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
            />

            <span className="w-10 text-xs font-mono text-slate-500">{comp.unit}</span>

            {components.length > 1 && (
              <button
                type="button"
                onClick={() => removeComponentRow(idx)}
                className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Operations Section */}
      <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
            <Building2 className="w-4 h-4 mr-1 text-slate-500" /> Work Operations Sequence
          </h4>
          <button
            type="button"
            onClick={addOperationRow}
            className="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold flex items-center transition-colors"
          >
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Operation
          </button>
        </div>

        {operations.map((op, idx) => (
          <div key={idx} className="flex items-center space-x-2">
            <span className="w-5 text-xs font-mono font-bold text-slate-500 text-center">#{op.sequence}</span>

            <input
              type="text"
              value={op.operationName}
              onChange={(e) => updateOperationRow(idx, 'operationName', e.target.value)}
              placeholder="Operation Name (e.g. Frame Cutting)"
              className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
            />

            <select
              value={op.workCenterId}
              onChange={(e) => updateOperationRow(idx, 'workCenterId', e.target.value)}
              className="w-44 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-emerald-600"
            >
              <option value="">Select Work Center...</option>
              {workCenters.map(wc => (
                <option key={wc.id} value={wc.id}>
                  {wc.name} ({wc.code})
                </option>
              ))}
            </select>

            <input
              type="number"
              value={op.expectedDurationMinutes}
              onChange={(e) => updateOperationRow(idx, 'expectedDurationMinutes', parseInt(e.target.value, 10))}
              placeholder="Min"
              className="w-20 px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
            />

            {operations.length > 1 && (
              <button
                type="button"
                onClick={() => removeOperationRow(idx)}
                className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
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
          {loading ? 'Saving BOM...' : 'Create BOM Recipe'}
        </button>
      </div>
    </form>
  );
};

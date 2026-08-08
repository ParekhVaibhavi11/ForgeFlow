import React, { useState, useEffect } from 'react';
import { stockApi, reportsApi } from '../api/domainApis';
import { DataTable } from '../components/common/DataTable';
import { FilterBar } from '../components/common/FilterBar';
import { Modal } from '../components/common/Modal';
import { ProductForm } from '../components/stock/ProductForm';
import { ManualAdjustmentModal } from '../components/stock/ManualAdjustmentModal';
import toast from 'react-hot-toast';
import { RefreshCw, Plus, FileSpreadsheet, FileText, ArrowUpRight, ArrowDownLeft, AlertCircle } from 'lucide-react';

export const StockLedgerPage = () => {
  const [activeTab, setActiveTab] = useState('LEDGER');
  const [products, setProducts] = useState([]);
  const [ledgerEntries, setLedgerEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    fetchStockData();
  }, []);

  const fetchStockData = async () => {
    setLoading(true);
    try {
      const [prodRes, ledgerRes] = await Promise.all([
        stockApi.listProducts(),
        stockApi.listLedger()
      ]);

      if (prodRes.success) setProducts(prodRes.data);
      if (ledgerRes.success) setLedgerEntries(ledgerRes.data);
    } catch (err) {
      toast.error('Failed to load inventory & stock ledger data');
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredLedger = ledgerEntries.filter(
    (e) =>
      e.product?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.product?.sku?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const ledgerColumns = [
    {
      header: 'Date & Time',
      accessorKey: 'createdAt',
      cell: (row) => <span className="font-mono text-xs text-slate-600">{new Date(row.createdAt).toLocaleString()}</span>
    },
    {
      header: 'Product Name',
      accessorKey: 'product',
      cell: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.product?.name}</p>
          <p className="text-[11px] text-slate-500 font-mono">{row.product?.sku}</p>
        </div>
      )
    },
    {
      header: 'Movement Type',
      accessorKey: 'movementType',
      cell: (row) => {
        let badgeStyle = 'bg-slate-100 text-slate-700 border-slate-200';
        let Icon = RefreshCw;
        if (row.movementType === 'IN') {
          badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-200';
          Icon = ArrowDownLeft;
        } else if (row.movementType === 'OUT') {
          badgeStyle = 'bg-rose-50 text-rose-700 border-rose-200';
          Icon = ArrowUpRight;
        } else if (row.movementType === 'ADJUSTMENT') {
          badgeStyle = 'bg-purple-50 text-purple-700 border-purple-200';
        }
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${badgeStyle}`}>
            <Icon className="w-3 h-3 mr-1" /> {row.movementType}
          </span>
        );
      }
    },
    {
      header: 'Quantity',
      accessorKey: 'quantity',
      cell: (row) => (
        <span className={`font-mono font-bold ${row.movementType === 'OUT' ? 'text-rose-600' : 'text-emerald-600'}`}>
          {row.movementType === 'OUT' ? -Math.abs(row.quantity) : `+${row.quantity}`} {row.product?.unit}
        </span>
      )
    },
    {
      header: 'Balance After',
      accessorKey: 'balanceAfter',
      cell: (row) => (
        <span className="font-mono font-bold text-slate-900">
          {row.balanceAfter} {row.product?.unit}
        </span>
      )
    },
    {
      header: 'Reference',
      accessorKey: 'referenceType',
      cell: (row) => <span className="text-xs text-slate-500 font-mono">{row.referenceType || 'SYSTEM'}</span>
    }
  ];

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Stock Ledger & Inventory</h1>
          <p className="text-xs text-slate-500">Live running stock balances and automated movement tracking</p>
        </div>

        <div className="flex items-center space-x-2">
          <a
            href={reportsApi.exportStockLedger('excel')}
            download
            className="px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors flex items-center space-x-1 shadow-xs"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span className="hidden sm:inline">Export Excel</span>
          </a>
          <a
            href={reportsApi.exportStockLedger('pdf')}
            download
            className="px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors flex items-center space-x-1 shadow-xs"
          >
            <FileText className="w-4 h-4 text-rose-600" />
            <span className="hidden sm:inline">Export PDF</span>
          </a>
          <button
            onClick={() => setIsAdjustModalOpen(true)}
            className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 text-xs font-semibold transition-colors flex items-center space-x-1"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-600" />
            <span>Manual Adjust</span>
          </button>
          <button
            onClick={() => {
              setSelectedProduct(null);
              setIsProductModalOpen(true);
            }}
            className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>New Product</span>
          </button>
        </div>
      </div>

      {/* Tabs Header */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('LEDGER')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'LEDGER' ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 shadow-xs' : 'text-slate-500 hover:text-slate-900'}`}
        >
          Live Stock Ledger ({ledgerEntries.length})
        </button>
        <button
          onClick={() => setActiveTab('PRODUCTS')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'PRODUCTS' ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 shadow-xs' : 'text-slate-500 hover:text-slate-900'}`}
        >
          Product Catalog ({products.length})
        </button>
      </div>

      <FilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onReset={() => setSearchQuery('')}
      />

      {activeTab === 'LEDGER' && (
        <DataTable
          columns={ledgerColumns}
          data={filteredLedger}
          isLoading={loading}
          emptyMessage="No stock ledger entries recorded."
        />
      )}

      {activeTab === 'PRODUCTS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map((p) => {
            const isLowStock = p.currentStock <= p.reorderLevel;

            return (
              <div
                key={p.id}
                className="bg-white p-5 rounded-xl border border-slate-200 hover:border-slate-300 transition-all space-y-3 shadow-xs"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{p.name}</h3>
                    <span className="text-xs font-mono text-emerald-700 font-semibold">{p.sku}</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider bg-slate-100 border border-slate-200 text-slate-700">
                    {p.type.replace('_', ' ')}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Current Stock</span>
                    <p className="text-base font-mono font-extrabold text-slate-900">
                      {p.currentStock} <span className="text-xs text-slate-500 font-normal">{p.unit}</span>
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase font-semibold">Reorder Threshold</span>
                    <p className="text-xs font-mono font-semibold text-slate-700">{p.reorderLevel} {p.unit}</p>
                  </div>
                </div>

                {isLowStock && (
                  <p className="text-xs text-amber-700 font-semibold flex items-center">
                    <AlertCircle className="w-3.5 h-3.5 mr-1 text-amber-600" /> Reorder Level Warning!
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      <Modal
        isOpen={isProductModalOpen}
        onClose={() => setIsProductModalOpen(false)}
        title={selectedProduct ? 'Edit Product' : 'Create Product Master'}
      >
        <ProductForm
          existingProduct={selectedProduct}
          onSuccess={fetchStockData}
          onClose={() => setIsProductModalOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={isAdjustModalOpen}
        onClose={() => setIsAdjustModalOpen(false)}
        title="Manual Inventory Adjustment"
      >
        <ManualAdjustmentModal
          products={products}
          onSuccess={fetchStockData}
          onClose={() => setIsAdjustModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

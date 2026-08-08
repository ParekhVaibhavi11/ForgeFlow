import React from 'react';
import { useUIStore } from '../../store/uiStore';
import {
  LayoutDashboard,
  KanbanSquare,
  Building2,
  Package,
  Layers,
  BarChart3,
  X,
  ChevronRight
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

export const RightSidebarMenu = () => {
  const { isMasterMenuOpen, closeMasterMenu } = useUIStore();

  if (!isMasterMenuOpen) return null;

  const menuItems = [
    { name: 'Dashboard / MOs', path: '/', icon: LayoutDashboard, description: 'Manufacturing Orders Landing & Availability' },
    { name: 'Work Orders Kanban', path: '/work-orders', icon: KanbanSquare, description: 'Shopfloor Operator Board & Execution' },
    { name: 'Work Centers', path: '/work-centers', icon: Building2, description: 'Capacities & Resource Utilization' },
    { name: 'Stock Ledger & Products', path: '/stock', icon: Package, description: 'Inventory Catalog & Auto Ledger Movements' },
    { name: 'Bill of Materials (BOM)', path: '/bom', icon: Layers, description: 'Product Recipes & Operation Sequences' },
    { name: 'Analytics & Insights', path: '/analytics', icon: BarChart3, description: 'Throughput & Delay Analysis' }
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={closeMasterMenu}
      ></div>

      <div className="fixed inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-sm bg-white border-l border-slate-200 text-slate-900 flex flex-col justify-between shadow-xl">
          {/* Header */}
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Master Navigation</h2>
              <p className="text-xs text-slate-500">ForgeFlow System Modules</p>
            </div>
            <button
              onClick={closeMasterMenu}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 flex-1 overflow-y-auto space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={closeMasterMenu}
                  className={({ isActive }) =>
                    `flex items-start space-x-3 p-3 rounded-lg border transition-all ${
                      isActive
                        ? 'bg-teal-50 border-teal-300 text-teal-900 font-semibold shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                    }`
                  }
                >
                  <div className="p-1.5 rounded bg-slate-100 text-slate-600 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-xs">{item.name}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{item.description}</p>
                  </div>
                </NavLink>
              );
            })}
          </nav>

          {/* Footer Info */}
          <div className="p-4 border-t border-slate-200 text-center">
            <p className="text-xs text-slate-400 font-mono">ForgeFlow MES v1.0.0</p>
          </div>
        </div>
      </div>
    </div>
  );
};

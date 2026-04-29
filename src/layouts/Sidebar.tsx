import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  ClipboardList,
  CreditCard,
  FileClock,
  LayoutDashboard,
  Package,
  Receipt,
  RotateCcw,
  SearchCheck,
  Settings,
  ShoppingCart,
  Store,
  Truck,
  Users,
  Warehouse,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAuthStore } from '../modules/auth/authStore';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'sales_staff', 'purchasing_staff', 'manager', 'viewer'] },
  { path: '/pos', label: 'POS Terminal', icon: Store, roles: ['admin', 'sales_staff', 'manager'] },
  { path: '/sales-orders', label: 'Sales Orders', icon: ShoppingCart, roles: ['admin', 'sales_staff', 'manager'] },
  { path: '/invoices', label: 'Invoices', icon: Receipt, roles: ['admin', 'sales_staff', 'manager'] },
  { path: '/customers', label: 'Customers', icon: Users, roles: ['admin', 'sales_staff', 'manager', 'viewer'] },
  { path: '/products', label: 'Products', icon: Package, roles: ['admin', 'sales_staff', 'purchasing_staff', 'manager', 'viewer'] },
  { path: '/inventory', label: 'Inventory', icon: Warehouse, roles: ['admin', 'purchasing_staff', 'manager', 'viewer'] },
  { path: '/purchase-orders', label: 'Purchase Orders', icon: ClipboardList, roles: ['admin', 'purchasing_staff', 'manager'] },
  { path: '/suppliers', label: 'Suppliers', icon: Truck, roles: ['admin', 'purchasing_staff', 'manager', 'viewer'] },
  { path: '/payments', label: 'Payments', icon: CreditCard, roles: ['admin', 'sales_staff', 'purchasing_staff', 'manager', 'viewer'] },
  { path: '/returns', label: 'Returns', icon: RotateCcw, roles: ['admin', 'sales_staff', 'purchasing_staff', 'manager'] },
  { path: '/reports', label: 'Reports', icon: BarChart3, roles: ['admin', 'manager', 'viewer'] },
  { path: '/users', label: 'Users and Roles', icon: Users, roles: ['admin', 'manager'] },
  { path: '/settings', label: 'Settings', icon: Settings, roles: ['admin', 'manager'] },
  { path: '/audit-logs', label: 'Audit Logs', icon: FileClock, roles: ['admin', 'manager', 'viewer'] },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed, onToggle }) => {
  const user = useAuthStore((state) => state.user);
  const items = navItems.filter((item) => item.roles.includes(user?.role ?? 'viewer'));

  return (
    <aside className={`flex flex-col bg-gray-900 text-white transition-all duration-300 ${collapsed ? 'w-16' : 'w-72'} min-h-screen flex-shrink-0`}>
      <div className="flex items-center justify-between px-4 py-4 border-b border-gray-700/50 h-16">
        <div className={`flex items-center gap-3 overflow-hidden ${collapsed ? 'mx-auto' : ''}`}>
          <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary-900/30">
            <Boxes className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-white leading-tight">Meridian ERP</p>
              <p className="text-xs text-gray-400">Sales & Purchases</p>
            </div>
          )}
        </div>
        {!collapsed && (
          <button onClick={onToggle} className="p-1 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {collapsed && (
        <button onClick={onToggle} className="p-2 hover:bg-gray-700 transition-colors flex justify-center">
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </button>
      )}

      <nav className="flex-1 overflow-y-auto py-3 scrollbar-thin">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 mx-2 rounded-lg transition-colors text-sm font-medium ${
              isActive ? 'bg-primary-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'
            } ${collapsed ? 'justify-center' : ''}`}
          >
            <item.icon className="w-4 h-4 flex-shrink-0" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-gray-700/50 p-3">
        {!collapsed ? (
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-9 h-9 bg-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-white">{user?.name.charAt(0)}</span>
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 truncate">{user?.role.replace('_', ' ')}</p>
            </div>
            <SearchCheck className="w-4 h-4 text-gray-500" />
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-9 h-9 bg-primary-600 rounded-full flex items-center justify-center">
              <span className="text-xs font-bold text-white">{user?.name.charAt(0)}</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

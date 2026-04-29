import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';
import { LoginPage } from '../modules/auth/LoginPage';
import { DashboardPage } from '../modules/dashboard/DashboardPage';
import { POSPage } from '../modules/pos/POSPage';
import { SalesOrdersPage } from '../modules/orders/SalesOrdersPage';
import { InvoicesPage } from '../modules/sales/InvoicesPage';
import { CustomersPage } from '../modules/customers/CustomersPage';
import { ProductsPage } from '../modules/products/ProductsPage';
import { InventoryPage } from '../modules/inventory/InventoryPage';
import { PurchaseOrdersPage } from '../modules/purchases/PurchaseOrdersPage';
import { SuppliersPage } from '../modules/suppliers/SuppliersPage';
import { PaymentsPage } from '../modules/payments/PaymentsPage';
import { ReturnsPage } from '../modules/returns/ReturnsPage';
import { ReportsPage } from '../modules/reports/ReportsPage';
import { UsersPage } from '../modules/users/UsersPage';
import { SettingsPage } from '../modules/settings/SettingsPage';
import { AuditLogsPage } from '../modules/audit-logs/AuditLogsPage';
import { useAuthStore } from '../modules/auth/authStore';

function RootRedirect() {
  const user = useAuthStore((state) => state.user);
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'sales_staff') return <Navigate to="/pos" replace />;
  if (user.role === 'purchasing_staff') return <Navigate to="/purchase-orders" replace />;
  return <Navigate to="/dashboard" replace />;
}

export const AppRouter: React.FC = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/" element={<MainLayout />}>
      <Route index element={<RootRedirect />} />
      <Route path="dashboard" element={<DashboardPage />} />
      <Route path="pos" element={<POSPage />} />
      <Route path="sales-orders" element={<SalesOrdersPage />} />
      <Route path="invoices" element={<InvoicesPage />} />
      <Route path="customers" element={<CustomersPage />} />
      <Route path="products" element={<ProductsPage />} />
      <Route path="inventory" element={<InventoryPage />} />
      <Route path="purchase-orders" element={<PurchaseOrdersPage />} />
      <Route path="suppliers" element={<SuppliersPage />} />
      <Route path="payments" element={<PaymentsPage />} />
      <Route path="returns" element={<ReturnsPage />} />
      <Route path="reports" element={<ReportsPage />} />
      <Route path="users" element={<UsersPage />} />
      <Route path="settings" element={<SettingsPage />} />
      <Route path="audit-logs" element={<AuditLogsPage />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

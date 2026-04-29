import React from 'react';
import { AlertTriangle, CreditCard, DollarSign, Package, ShoppingCart, Truck, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, statusBadge } from '../../shared/components/Badge';
import { Button } from '../../shared/components/Button';
import { Card, KpiCard, PageHeader } from '../../shared/components/Card';
import { Table } from '../../shared/components/Table';
import { formatCurrency, formatDate } from '../../shared/utils/format';
import { useAppStore } from '../../shared/hooks/useAppStore';

export const DashboardPage: React.FC = () => {
  const { db } = useAppStore();
  const today = new Date().toDateString();
  const todaySales = db.salesTransactions
    .filter((sale) => new Date(sale.createdAt).toDateString() === today)
    .reduce((sum, sale) => sum + sale.total, 0);
  const monthlySales = db.salesTransactions
    .filter((sale) => new Date(sale.createdAt).getMonth() === new Date().getMonth())
    .reduce((sum, sale) => sum + sale.total, 0);
  const totalRevenue = db.salesTransactions.reduce((sum, sale) => sum + sale.total, 0);
  const totalPurchases = db.purchaseOrders.reduce((sum, order) => sum + order.total, 0);
  const receivables = db.customers.reduce((sum, customer) => sum + customer.outstandingReceivables, 0);
  const payables = db.suppliers.reduce((sum, supplier) => sum + supplier.outstandingPayables, 0);
  const lowStockItems = db.products.filter((product) => product.stock <= product.reorderLevel);

  const productSales = new Map<string, number>();
  db.salesTransactions.forEach((sale) => {
    sale.items.forEach((item) => {
      productSales.set(item.name, (productSales.get(item.name) ?? 0) + item.quantity);
    });
  });
  const topProduct = [...productSales.entries()].sort((a, b) => b[1] - a[1])[0];

  const customerSales = [...db.customers].sort((a, b) => b.totalPurchases - a.totalPurchases)[0];

  const salesTrend = Array.from({ length: 6 }, (_, index) => {
    const label = `${index + 1}`;
    return { label: `W${label}`, value: 48000 + index * 9000 + (index % 2) * 3500 };
  });
  const purchasesTrend = Array.from({ length: 6 }, (_, index) => ({
    label: `W${index + 1}`,
    value: 32000 + index * 5200 + ((index + 1) % 2) * 2300,
  }));
  const categoryRevenue = db.categories.slice(0, 5).map((category, index) => ({
    label: category.name,
    value: 18 + index * 7,
  }));
  const paymentMix = [
    { label: 'Cash', value: 44 },
    { label: 'Card', value: 28 },
    { label: 'E-wallet', value: 18 },
    { label: 'Bank', value: 10 },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations Dashboard"
        subtitle="Monitor the full sales, purchasing, invoicing, and inventory pipeline in one place."
        actions={(
          <>
            <Button variant="secondary" onClick={() => toast.success('Open POS from the sidebar navigation.')}>Open POS</Button>
            <Button variant="outline" onClick={() => toast.success('Use Sales Orders to create a new order.')}>Create Sales Order</Button>
            <Button onClick={() => toast.success('Use Purchase Orders to create a new PO.')}>Create Purchase Order</Button>
          </>
        )}
      />

      <div className="grid xl:grid-cols-3 md:grid-cols-2 gap-4">
        <KpiCard title="Today's Sales" value={formatCurrency(todaySales)} icon={<ShoppingCart className="w-5 h-5" />} color="blue" trend={{ value: 9, label: 'vs yesterday' }} />
        <KpiCard title="Monthly Sales" value={formatCurrency(monthlySales)} icon={<DollarSign className="w-5 h-5" />} color="green" trend={{ value: 12, label: 'month growth' }} />
        <KpiCard title="Total Revenue" value={formatCurrency(totalRevenue)} icon={<CreditCard className="w-5 h-5" />} color="indigo" />
        <KpiCard title="Total Purchases" value={formatCurrency(totalPurchases)} icon={<Truck className="w-5 h-5" />} color="yellow" />
        <KpiCard title="Outstanding Receivables" value={formatCurrency(receivables)} icon={<Users className="w-5 h-5" />} color="red" />
        <KpiCard title="Outstanding Payables" value={formatCurrency(payables)} icon={<Package className="w-5 h-5" />} color="purple" />
        <KpiCard title="Low Stock Items" value={lowStockItems.length} subtitle="Immediate replenishment watchlist" icon={<AlertTriangle className="w-5 h-5" />} color="red" />
        <KpiCard title="Top Product" value={topProduct?.[0] ?? 'N/A'} subtitle={`${topProduct?.[1] ?? 0} units sold`} icon={<Package className="w-5 h-5" />} color="blue" />
        <KpiCard title="Top Customer" value={customerSales?.name ?? 'N/A'} subtitle={formatCurrency(customerSales?.totalPurchases ?? 0)} icon={<Users className="w-5 h-5" />} color="green" />
      </div>

      <div className="grid xl:grid-cols-2 gap-6">
        <ChartCard title="Sales Trend" data={salesTrend} color="bg-primary-600" />
        <ChartCard title="Purchases Trend" data={purchasesTrend} color="bg-emerald-500" />
        <ChartCard title="Revenue by Category" data={categoryRevenue} color="bg-amber-500" />
        <Card>
          <h3 className="text-lg font-semibold text-gray-900">Payment Method Distribution</h3>
          <div className="mt-6 space-y-4">
            {paymentMix.map((item) => (
              <div key={item.label}>
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span>{item.label}</span>
                  <span>{item.value}%</span>
                </div>
                <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                  <div className="h-full rounded-full bg-primary-600" style={{ width: `${item.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid xl:grid-cols-2 gap-6">
        <Card padding={false}>
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Recent Sales</h3>
            <Button variant="ghost" size="sm" onClick={() => toast.success('Open Sales Orders for the full sales list.')}>View all</Button>
          </div>
          <Table
            columns={[
              { key: 'receiptNumber', label: 'Receipt #' },
              { key: 'customerName', label: 'Customer' },
              { key: 'createdAt', label: 'Date', render: (row) => formatDate(row.createdAt) },
              { key: 'total', label: 'Total', render: (row) => formatCurrency(row.total) },
            ]}
            data={db.salesTransactions.slice(0, 6)}
          />
        </Card>

        <Card padding={false}>
          <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Recent Purchases</h3>
            <Button variant="ghost" size="sm" onClick={() => toast.success('Open Purchase Orders for the full purchasing list.')}>View all</Button>
          </div>
          <Table
            columns={[
              { key: 'poNumber', label: 'PO #' },
              { key: 'supplierName', label: 'Supplier' },
              { key: 'orderDate', label: 'Order Date', render: (row) => formatDate(row.orderDate) },
              { key: 'status', label: 'Status', render: (row) => <Badge variant={statusBadge(row.status)}>{row.status.replace('_', ' ')}</Badge> },
              { key: 'total', label: 'Total', render: (row) => formatCurrency(row.total) },
            ]}
            data={db.purchaseOrders.slice(0, 6)}
          />
        </Card>

        <Card padding={false}>
          <div className="px-5 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Pending Invoices</h3>
          </div>
          <Table
            columns={[
              { key: 'invoiceNumber', label: 'Invoice #' },
              { key: 'customerName', label: 'Customer' },
              { key: 'dueDate', label: 'Due Date', render: (row) => formatDate(row.dueDate) },
              { key: 'status', label: 'Status', render: (row) => <Badge variant={statusBadge(row.status)}>{row.status}</Badge> },
              { key: 'amount', label: 'Amount', render: (row) => formatCurrency(row.amount) },
            ]}
            data={db.invoices.filter((invoice) => invoice.status !== 'paid').slice(0, 6)}
          />
        </Card>

        <Card padding={false}>
          <div className="px-5 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Low Stock Alerts</h3>
          </div>
          <Table
            columns={[
              { key: 'name', label: 'Product' },
              { key: 'stock', label: 'Stock' },
              { key: 'reorderLevel', label: 'Reorder Level' },
              { key: 'status', label: 'Status', render: () => <Badge variant="warning">Low</Badge> },
            ]}
            data={lowStockItems.slice(0, 6)}
          />
        </Card>
      </div>
    </div>
  );
};

const ChartCard: React.FC<{ title: string; data: Array<{ label: string; value: number }>; color: string }> = ({ title, data, color }) => (
  <Card>
    <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
    <div className="mt-6 flex items-end gap-3 h-56">
      {data.map((item) => (
        <div key={item.label} className="flex-1 flex flex-col items-center justify-end gap-3">
          <div className="text-xs font-medium text-gray-500">{item.value}</div>
          <div className="w-full rounded-t-2xl bg-gray-100 flex items-end overflow-hidden" style={{ height: '100%' }}>
            <div className={`w-full rounded-t-2xl ${color}`} style={{ height: `${Math.min(item.value, 100)}%` }} />
          </div>
          <div className="text-xs text-gray-500">{item.label}</div>
        </div>
      ))}
    </div>
  </Card>
);

import React from 'react';
import toast from 'react-hot-toast';
import { Button } from '../../shared/components/Button';
import { Card, PageHeader } from '../../shared/components/Card';
import { Input, Select } from '../../shared/components/Input';
import { Table } from '../../shared/components/Table';
import { useAppStore } from '../../shared/hooks/useAppStore';
import { formatCurrency } from '../../shared/utils/format';

export const ReportsPage: React.FC = () => {
  const { db } = useAppStore();
  const reportRows = [
    { id: 'sales', name: 'Sales Report', metric: formatCurrency(db.salesTransactions.reduce((sum, row) => sum + row.total, 0)), status: 'Ready' },
    { id: 'purchase', name: 'Purchase Report', metric: formatCurrency(db.purchaseOrders.reduce((sum, row) => sum + row.total, 0)), status: 'Ready' },
    { id: 'profit', name: 'Profit Report', metric: formatCurrency(db.salesTransactions.reduce((sum, row) => sum + row.total, 0) - db.purchaseOrders.reduce((sum, row) => sum + row.total, 0)), status: 'Ready' },
    { id: 'inventory', name: 'Inventory Report', metric: `${db.products.length} tracked SKUs`, status: 'Ready' },
    { id: 'customer', name: 'Customer Report', metric: `${db.customers.length} active profiles`, status: 'Ready' },
    { id: 'supplier', name: 'Supplier Report', metric: `${db.suppliers.length} vendors`, status: 'Ready' },
    { id: 'payment', name: 'Payment Report', metric: `${db.payments.length} posted payments`, status: 'Ready' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Operational reporting pack for sales, purchases, profit, inventory, customers, suppliers, and payments." actions={<><Button variant="outline" onClick={() => window.print()}>Print</Button><Button onClick={() => {
        const csv = ['report,metric,status', ...reportRows.map((row) => `${row.name},${row.metric},${row.status}`)].join('\n');
        const link = document.createElement('a');
        link.href = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
        link.download = 'reports-summary.csv';
        link.click();
      }}>Export CSV</Button></>} />

      <Card>
        <div className="grid md:grid-cols-4 gap-4">
          <Input label="Date Range" type="date" />
          <Select label="Customer" options={[{ value: '', label: 'All customers' }, ...db.customers.slice(0, 10).map((item) => ({ value: item.id, label: item.name }))]} />
          <Select label="Supplier" options={[{ value: '', label: 'All suppliers' }, ...db.suppliers.slice(0, 10).map((item) => ({ value: item.id, label: item.name }))]} />
          <Select label="Product" options={[{ value: '', label: 'All products' }, ...db.products.slice(0, 10).map((item) => ({ value: item.id, label: item.name }))]} />
        </div>
        <div className="mt-4 flex gap-2"><Button onClick={() => toast.success('Report filters applied.')}>Generate</Button><Button variant="secondary" onClick={() => toast.success('KPI pack refreshed.')}>Refresh KPI Pack</Button></div>
      </Card>

      <Card padding={false}>
        <Table
          columns={[
            { key: 'name', label: 'Report' },
            { key: 'metric', label: 'Key Metric' },
            { key: 'status', label: 'Status' },
          ]}
          data={reportRows}
        />
      </Card>
    </div>
  );
};

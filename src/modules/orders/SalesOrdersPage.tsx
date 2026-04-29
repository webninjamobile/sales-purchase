import React, { useState } from 'react';
import { Badge, statusBadge } from '../../shared/components/Badge';
import { Button } from '../../shared/components/Button';
import { Card, PageHeader } from '../../shared/components/Card';
import { Input, Select, Textarea } from '../../shared/components/Input';
import { Modal } from '../../shared/components/Modal';
import { Pagination, Table } from '../../shared/components/Table';
import { formatCurrency, formatDate } from '../../shared/utils/format';
import { useAppStore } from '../../shared/hooks/useAppStore';
import { usePagination } from '../../shared/hooks/usePagination';

export const SalesOrdersPage: React.FC = () => {
  const { db, createSalesOrder, updateSalesOrderStatus, createInvoiceFromOrder } = useAppStore();
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(db.customers[0]?.id ?? '');
  const [selectedProductId, setSelectedProductId] = useState(db.products[0]?.id ?? '');
  const [quantity, setQuantity] = useState('1');
  const [discount, setDiscount] = useState('0');
  const [notes, setNotes] = useState('');

  const orders = db.salesOrders.filter((order) => (
    order.orderNumber.toLowerCase().includes(search.toLowerCase())
    || order.customerName.toLowerCase().includes(search.toLowerCase())
  ));
  const pagination = usePagination(orders, 10);

  const product = db.products.find((item) => item.id === selectedProductId);
  const customer = db.customers.find((item) => item.id === selectedCustomerId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales Orders"
        subtitle="Manage draft, confirmed, paid, and cancelled sales orders before or after POS checkout."
        actions={<Button onClick={() => setShowCreate(true)}>Create Sales Order</Button>}
      />

      <Card padding={false}>
        <div className="p-5 border-b border-gray-200 flex flex-wrap gap-3 items-center justify-between">
          <Input placeholder="Search order or customer" value={search} onChange={(event) => setSearch(event.target.value)} className="min-w-[280px]" />
          <div className="flex items-center gap-2">
            <Button variant="outline">Print Invoice</Button>
            <Button variant="secondary">Export</Button>
          </div>
        </div>
        <Table
          columns={[
            { key: 'orderNumber', label: 'Order #' },
            { key: 'customerName', label: 'Customer' },
            { key: 'createdAt', label: 'Date', render: (row) => formatDate(row.createdAt) },
            { key: 'status', label: 'Status', render: (row) => <Badge variant={statusBadge(row.status)}>{row.status}</Badge> },
            { key: 'paymentStatus', label: 'Payment Status', render: (row) => <Badge variant={statusBadge(row.paymentStatus)}>{row.paymentStatus}</Badge> },
            { key: 'total', label: 'Total', render: (row) => formatCurrency(row.total) },
            {
              key: 'actions',
              label: 'Actions',
              render: (row) => (
                <div className="flex gap-2">
                  <Button size="xs" variant="secondary" onClick={() => updateSalesOrderStatus(row.id, 'confirmed')}>Confirm</Button>
                  <Button size="xs" variant="success" onClick={() => updateSalesOrderStatus(row.id, 'paid')}>Mark Paid</Button>
                  <Button size="xs" variant="outline" onClick={() => createInvoiceFromOrder(row.id)}>Invoice</Button>
                  <Button size="xs" variant="danger" onClick={() => updateSalesOrderStatus(row.id, 'cancelled')}>Cancel</Button>
                </div>
              ),
            },
          ]}
          data={pagination.pagedItems}
        />
        <Pagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onChange={pagination.setPage} />
      </Card>

      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Create Sales Order"
        footer={(
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowCreate(false)}>Close</Button>
            <Button
              onClick={() => {
                if (!product || !customer) return;
                createSalesOrder({
                  customerId: customer.id,
                  customerName: customer.name,
                  notes,
                  items: [{
                    productId: product.id,
                    sku: product.sku,
                    name: product.name,
                    quantity: Number(quantity),
                    unitPrice: product.price,
                    discount: Number(discount),
                    taxRate: 0.12,
                    subtotal: Number(quantity) * product.price - Number(discount),
                  }],
                });
                setShowCreate(false);
              }}
            >
              Save Order
            </Button>
          </div>
        )}
      >
        <div className="grid md:grid-cols-2 gap-4">
          <Select label="Customer" value={selectedCustomerId} onChange={(event) => setSelectedCustomerId(event.target.value)} options={db.customers.map((item) => ({ value: item.id, label: item.name }))} />
          <Select label="Product" value={selectedProductId} onChange={(event) => setSelectedProductId(event.target.value)} options={db.products.map((item) => ({ value: item.id, label: item.name }))} />
          <Input label="Quantity" type="number" value={quantity} onChange={(event) => setQuantity(event.target.value)} />
          <Input label="Discount" type="number" value={discount} onChange={(event) => setDiscount(event.target.value)} />
          <div className="md:col-span-2">
            <Textarea label="Notes" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Optional order notes" />
          </div>
        </div>
      </Modal>
    </div>
  );
};

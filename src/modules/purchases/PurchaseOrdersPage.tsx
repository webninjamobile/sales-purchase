import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Badge, statusBadge } from '../../shared/components/Badge';
import { Button } from '../../shared/components/Button';
import { Card, PageHeader } from '../../shared/components/Card';
import { Input, Select, Textarea } from '../../shared/components/Input';
import { Modal } from '../../shared/components/Modal';
import { Pagination, Table } from '../../shared/components/Table';
import { useAppStore } from '../../shared/hooks/useAppStore';
import { usePagination } from '../../shared/hooks/usePagination';
import { formatCurrency, formatDate } from '../../shared/utils/format';

export const PurchaseOrdersPage: React.FC = () => {
  const { db, createPurchaseOrder, approvePurchaseOrder, receivePurchaseOrder } = useAppStore();
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [receivingId, setReceivingId] = useState<string | null>(null);
  const [supplierId, setSupplierId] = useState(db.suppliers[0]?.id ?? '');
  const [productId, setProductId] = useState(db.products[0]?.id ?? '');
  const [quantity, setQuantity] = useState('10');
  const [unitCost, setUnitCost] = useState(String(db.products[0]?.cost ?? 0));
  const [expectedDate, setExpectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [receivingMap, setReceivingMap] = useState<Record<string, number>>({});

  const filtered = db.purchaseOrders.filter((order) => order.poNumber.toLowerCase().includes(search.toLowerCase()) || order.supplierName.toLowerCase().includes(search.toLowerCase()));
  const pagination = usePagination(filtered, 10);
  const receivingOrder = db.purchaseOrders.find((order) => order.id === receivingId);

  return (
    <div className="space-y-6">
      <PageHeader title="Purchase Orders" subtitle="Create, approve, receive, and partially receive supplier orders with inventory impact." actions={<Button onClick={() => setShowCreate(true)}>Create PO</Button>} />
      <Card padding={false}>
        <div className="p-5 border-b border-gray-200 flex items-center justify-between gap-3">
          <Input placeholder="Search PO or supplier" value={search} onChange={(event) => setSearch(event.target.value)} className="min-w-[280px]" />
          <div className="flex gap-2"><Button variant="outline" onClick={() => window.print()}>Print</Button><Button variant="secondary" onClick={() => toast.success('PO export stub triggered.')}>Export</Button></div>
        </div>
        <Table
          columns={[
            { key: 'poNumber', label: 'PO #' },
            { key: 'supplierName', label: 'Supplier' },
            { key: 'orderDate', label: 'Order Date', render: (row) => formatDate(row.orderDate) },
            { key: 'expectedDate', label: 'Expected Date', render: (row) => formatDate(row.expectedDate) },
            { key: 'status', label: 'Status', render: (row) => <Badge variant={statusBadge(row.status)}>{row.status.replace('_', ' ')}</Badge> },
            { key: 'total', label: 'Total', render: (row) => formatCurrency(row.total) },
            {
              key: 'actions',
              label: 'Actions',
              render: (row) => (
                <div className="flex gap-2">
                  <Button size="xs" variant="secondary" onClick={() => approvePurchaseOrder(row.id)}>Approve</Button>
                  <Button size="xs" variant="success" onClick={() => { setReceivingId(row.id); setReceivingMap(Object.fromEntries(row.items.map((item) => [item.productId, Math.max(item.quantity - item.receivedQuantity, 0)]))); }}>Receive</Button>
                  <Button size="xs" variant="danger" onClick={() => toast.success(`Cancellation requested for ${row.poNumber}`)}>Cancel</Button>
                </div>
              ),
            },
          ]}
          data={pagination.pagedItems}
        />
        <Pagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onChange={pagination.setPage} />
      </Card>

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Purchase Order" footer={<div className="flex justify-end gap-3"><Button variant="secondary" onClick={() => setShowCreate(false)}>Close</Button><Button onClick={() => {
        const supplier = db.suppliers.find((item) => item.id === supplierId);
        if (!supplier) return;
        createPurchaseOrder({
          supplierId,
          supplierName: supplier.name,
          expectedDate: new Date(expectedDate).toISOString(),
          items: [{ productId, quantity: Number(quantity), unitCost: Number(unitCost) }],
          notes,
        });
        setShowCreate(false);
      }}>Save PO</Button></div>}>
        <div className="grid md:grid-cols-2 gap-4">
          <Select label="Supplier" value={supplierId} onChange={(event) => setSupplierId(event.target.value)} options={db.suppliers.map((item) => ({ value: item.id, label: item.name }))} />
          <Select label="Product" value={productId} onChange={(event) => { const next = db.products.find((item) => item.id === event.target.value); setProductId(event.target.value); setUnitCost(String(next?.cost ?? 0)); }} options={db.products.map((item) => ({ value: item.id, label: item.name }))} />
          <Input label="Quantity" type="number" value={quantity} onChange={(event) => setQuantity(event.target.value)} />
          <Input label="Unit Cost" type="number" value={unitCost} onChange={(event) => setUnitCost(event.target.value)} />
          <Input label="Expected Delivery" type="date" value={expectedDate} onChange={(event) => setExpectedDate(event.target.value)} />
          <div className="md:col-span-2"><Textarea label="Notes" value={notes} onChange={(event) => setNotes(event.target.value)} /></div>
        </div>
      </Modal>

      <Modal isOpen={Boolean(receivingOrder)} onClose={() => setReceivingId(null)} title="Receive Purchase Order" footer={<div className="flex justify-end gap-3"><Button variant="secondary" onClick={() => setReceivingId(null)}>Cancel</Button><Button onClick={() => {
        if (!receivingId) return;
        receivePurchaseOrder(receivingId, receivingMap);
        setReceivingId(null);
      }}>Post Receiving</Button></div>}>
        <div className="space-y-4">
          {receivingOrder?.items.map((item) => (
            <div key={item.productId} className="grid md:grid-cols-[1fr_140px_140px] gap-4 items-end">
              <div>
                <p className="font-medium text-gray-900">{item.name}</p>
                <p className="text-sm text-gray-500">Ordered {item.quantity} | Received {item.receivedQuantity}</p>
              </div>
              <Input label="Receive Qty" type="number" value={String(receivingMap[item.productId] ?? 0)} onChange={(event) => setReceivingMap({ ...receivingMap, [item.productId]: Number(event.target.value) })} />
              <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-gray-600">Remaining {Math.max(item.quantity - item.receivedQuantity, 0)}</div>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};

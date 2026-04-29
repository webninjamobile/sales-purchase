import React, { useState } from 'react';
import { ArrowRightLeft, Warehouse } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge } from '../../shared/components/Badge';
import { Button } from '../../shared/components/Button';
import { Card, PageHeader } from '../../shared/components/Card';
import { Input } from '../../shared/components/Input';
import { Modal } from '../../shared/components/Modal';
import { Pagination, Table } from '../../shared/components/Table';
import { useAppStore } from '../../shared/hooks/useAppStore';
import { usePagination } from '../../shared/hooks/usePagination';
import { formatDateTime } from '../../shared/utils/format';

export const InventoryPage: React.FC = () => {
  const { db, adjustInventory } = useAppStore();
  const [search, setSearch] = useState('');
  const [adjustingId, setAdjustingId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState('0');
  const [showMovements, setShowMovements] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [transferProductId, setTransferProductId] = useState('');
  const [fromWarehouseId, setFromWarehouseId] = useState('');
  const [toWarehouseId, setToWarehouseId] = useState('');
  const [transferQuantity, setTransferQuantity] = useState('1');

  const filtered = db.products.filter((product) => product.name.toLowerCase().includes(search.toLowerCase()) || product.sku.toLowerCase().includes(search.toLowerCase()));
  const pagination = usePagination(filtered, 10);

  return (
    <div className="space-y-6">
      <PageHeader title="Inventory" subtitle="Real-time stock levels, reserved units, reorder signals, and movement traceability." actions={<Button variant="outline" onClick={() => setShowMovements(true)}>View Movement</Button>} />
      <Card padding={false}>
        <div className="p-5 border-b border-gray-200 flex items-center justify-between gap-3">
          <Input placeholder="Search product inventory" value={search} onChange={(event) => setSearch(event.target.value)} className="min-w-[280px]" />
          <div className="flex gap-2"><Button variant="secondary" onClick={() => {
            const initialProduct = filtered[0] ?? db.products[0];
            setTransferProductId(initialProduct?.id ?? '');
            setFromWarehouseId(initialProduct?.warehouseId ?? db.warehouses[0]?.id ?? '');
            setToWarehouseId(db.warehouses.find((item) => item.id !== (initialProduct?.warehouseId ?? ''))?.id ?? db.warehouses[0]?.id ?? '');
            setTransferQuantity('1');
            setShowTransfer(true);
          }}>Transfer</Button><Button onClick={() => filtered[0] && setAdjustingId(filtered[0].id)}>Adjust</Button></div>
        </div>
        <Table
          columns={[
            { key: 'name', label: 'Product' },
            { key: 'stock', label: 'Stock' },
            { key: 'reserved', label: 'Reserved' },
            { key: 'reorderLevel', label: 'Reorder Level' },
            { key: 'status', label: 'Status', render: (row) => <Badge variant={row.stock <= row.reorderLevel ? 'warning' : 'success'}>{row.stock <= row.reorderLevel ? 'Low' : 'Normal'}</Badge> },
            { key: 'actions', label: 'Actions', render: (row) => <div className="flex gap-2"><Button size="xs" variant="secondary" onClick={() => setAdjustingId(row.id)}>Adjust</Button><Button size="xs" variant="outline" onClick={() => setShowMovements(true)}>Movement</Button></div> },
          ]}
          data={pagination.pagedItems}
        />
        <Pagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onChange={pagination.setPage} />
      </Card>

      <Modal isOpen={Boolean(adjustingId)} onClose={() => setAdjustingId(null)} title="Adjust Inventory" footer={<div className="flex justify-end gap-3"><Button variant="secondary" onClick={() => setAdjustingId(null)}>Cancel</Button><Button onClick={() => { if (!adjustingId) return; adjustInventory(adjustingId, Number(quantity)); setQuantity('0'); setAdjustingId(null); }}>Post Adjustment</Button></div>}>
        <Input label="Adjustment Quantity" type="number" value={quantity} onChange={(event) => setQuantity(event.target.value)} placeholder="Use negative values to decrease stock" />
      </Modal>

      <Modal
        isOpen={showTransfer}
        onClose={() => setShowTransfer(false)}
        title="Transfer Inventory"
        footer={<div className="flex justify-end gap-3"><Button variant="secondary" onClick={() => setShowTransfer(false)}>Cancel</Button><Button onClick={() => {
          const product = db.products.find((item) => item.id === transferProductId);
          const fromWarehouse = db.warehouses.find((item) => item.id === fromWarehouseId);
          const toWarehouse = db.warehouses.find((item) => item.id === toWarehouseId);
          toast.success(
            product && fromWarehouse && toWarehouse
              ? `Demo transfer queued: ${transferQuantity} ${product.name} from ${fromWarehouse.name} to ${toWarehouse.name}.`
              : 'Demo transfer simulated.',
          );
          setShowTransfer(false);
        }}>Run Demo Transfer</Button></div>}
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-dashed border-primary-200 bg-primary-50/60 p-6">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center text-primary-600 shadow-sm">
                <ArrowRightLeft className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-semibold text-gray-900">Demo transfer workflow</h3>
                <p className="mt-1 text-sm text-gray-500">
                  This modal simulates a warehouse transfer request for demo purposes only. It does not update live stock balances.
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <select
              value={transferProductId}
              onChange={(event) => {
                const product = db.products.find((item) => item.id === event.target.value);
                setTransferProductId(event.target.value);
                setFromWarehouseId(product?.warehouseId ?? db.warehouses[0]?.id ?? '');
              }}
              className="w-full border rounded-lg px-3 py-2 text-sm text-gray-900 border-gray-300 bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
            >
              {db.products.map((product) => (
                <option key={product.id} value={product.id}>{product.name}</option>
              ))}
            </select>
            <Input label="Transfer Quantity" type="number" value={transferQuantity} onChange={(event) => setTransferQuantity(event.target.value)} />
            <select
              value={fromWarehouseId}
              onChange={(event) => setFromWarehouseId(event.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm text-gray-900 border-gray-300 bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
            >
              {db.warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>
              ))}
            </select>
            <select
              value={toWarehouseId}
              onChange={(event) => setToWarehouseId(event.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm text-gray-900 border-gray-300 bg-white hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
            >
              {db.warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <Warehouse className="w-4 h-4" />
              Transfer Summary
            </div>
            <p className="mt-2 text-sm text-gray-500">
              {transferQuantity} unit(s) will be staged from{' '}
              {db.warehouses.find((item) => item.id === fromWarehouseId)?.name ?? 'source warehouse'} to{' '}
              {db.warehouses.find((item) => item.id === toWarehouseId)?.name ?? 'destination warehouse'}.
            </p>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showMovements} onClose={() => setShowMovements(false)} title="Inventory Movement" size="xl" footer={<div className="flex justify-end"><Button variant="secondary" onClick={() => setShowMovements(false)}>Close</Button></div>}>
        <Table
          columns={[
            { key: 'productName', label: 'Product' },
            { key: 'type', label: 'Movement Type' },
            { key: 'quantity', label: 'Qty' },
            { key: 'reference', label: 'Reference' },
            { key: 'createdAt', label: 'Date', render: (row) => formatDateTime(row.createdAt) },
          ]}
          data={db.inventoryMovements.slice(0, 20)}
        />
      </Modal>
    </div>
  );
};

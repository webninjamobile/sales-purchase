import React, { useState } from 'react';
import { Badge, statusBadge } from '../../shared/components/Badge';
import { Button } from '../../shared/components/Button';
import { Card, PageHeader } from '../../shared/components/Card';
import { Input, Select } from '../../shared/components/Input';
import { Modal } from '../../shared/components/Modal';
import { Pagination, Table } from '../../shared/components/Table';
import { useAppStore } from '../../shared/hooks/useAppStore';
import { usePagination } from '../../shared/hooks/usePagination';
import { formatDate } from '../../shared/utils/format';

export const ReturnsPage: React.FC = () => {
  const { db, createReturn, approveReturn, rejectReturn, restockReturn } = useAppStore();
  const [showCreate, setShowCreate] = useState(false);
  const [productId, setProductId] = useState(db.products[0]?.id ?? '');
  const [type, setType] = useState<'sales' | 'purchase'>('sales');
  const [quantity, setQuantity] = useState('1');
  const [reason, setReason] = useState<'damaged' | 'wrong_item' | 'expired' | 'customer_return'>('customer_return');
  const [returnToStock, setReturnToStock] = useState(true);
  const pagination = usePagination(db.returns, 10);

  return (
    <div className="space-y-6">
      <PageHeader title="Returns" subtitle="Create and process sales or purchase returns with stock corrections when needed." actions={<Button onClick={() => setShowCreate(true)}>Create Return</Button>} />
      <Card padding={false}>
        <Table
          columns={[
            { key: 'returnNumber', label: 'Return #' },
            { key: 'type', label: 'Type' },
            { key: 'productName', label: 'Product' },
            { key: 'quantity', label: 'Qty' },
            { key: 'reason', label: 'Reason' },
            { key: 'status', label: 'Status', render: (row) => <Badge variant={statusBadge(row.status)}>{row.status}</Badge> },
            { key: 'createdAt', label: 'Date', render: (row) => formatDate(row.createdAt) },
            { key: 'actions', label: 'Actions', render: (row) => <div className="flex gap-2"><Button size="xs" variant="secondary" onClick={() => approveReturn(row.id)}>Approve</Button><Button size="xs" variant="danger" onClick={() => rejectReturn(row.id)}>Reject</Button><Button size="xs" variant="outline" onClick={() => restockReturn(row.id)}>Return to stock</Button></div> },
          ]}
          data={pagination.pagedItems}
        />
        <Pagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onChange={pagination.setPage} />
      </Card>
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create Return" footer={<div className="flex justify-end gap-3"><Button variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Button><Button onClick={() => {
        const product = db.products.find((item) => item.id === productId);
        if (!product) return;
        createReturn({
          type,
          productId,
          productName: product.name,
          quantity: Number(quantity),
          reason,
          returnToStock,
        });
        setShowCreate(false);
      }}>Save Return</Button></div>}>
        <div className="grid md:grid-cols-2 gap-4">
          <Select label="Type" value={type} onChange={(event) => setType(event.target.value as typeof type)} options={[{ value: 'sales', label: 'Sales Return' }, { value: 'purchase', label: 'Purchase Return' }]} />
          <Select label="Product" value={productId} onChange={(event) => setProductId(event.target.value)} options={db.products.map((item) => ({ value: item.id, label: item.name }))} />
          <Input label="Quantity" type="number" value={quantity} onChange={(event) => setQuantity(event.target.value)} />
          <Select label="Reason" value={reason} onChange={(event) => setReason(event.target.value as typeof reason)} options={[{ value: 'damaged', label: 'Damaged' }, { value: 'wrong_item', label: 'Wrong item' }, { value: 'expired', label: 'Expired' }, { value: 'customer_return', label: 'Customer return' }]} />
          <label className="md:col-span-2 flex items-center gap-2 text-sm text-gray-700">
            <input type="checkbox" checked={returnToStock} onChange={(event) => setReturnToStock(event.target.checked)} />
            Return to stock after approval
          </label>
        </div>
      </Modal>
    </div>
  );
};

import React, { useState } from 'react';
import { FileSpreadsheet, UploadCloud } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge, statusBadge } from '../../shared/components/Badge';
import { Button } from '../../shared/components/Button';
import { Card, PageHeader } from '../../shared/components/Card';
import { Input, Select } from '../../shared/components/Input';
import { Modal } from '../../shared/components/Modal';
import { Pagination, Table } from '../../shared/components/Table';
import { usePagination } from '../../shared/hooks/usePagination';
import { useAppStore } from '../../shared/hooks/useAppStore';
import type { Product } from '../../shared/types';
import { formatCurrency } from '../../shared/utils/format';

const emptyProduct: Product = {
  id: '',
  sku: '',
  barcode: '',
  name: '',
  categoryId: '',
  cost: 0,
  price: 0,
  stock: 0,
  reserved: 0,
  reorderLevel: 0,
  warehouseId: 'wh-1',
  status: 'active',
  updatedAt: '',
};

export const ProductsPage: React.FC = () => {
  const { db, saveProduct } = useAppStore();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [demoFileName, setDemoFileName] = useState('');
  const filtered = db.products.filter((product) => product.name.toLowerCase().includes(search.toLowerCase()) || product.sku.toLowerCase().includes(search.toLowerCase()));
  const pagination = usePagination(filtered, 10);

  return (
    <div className="space-y-6">
      <PageHeader title="Products" subtitle="Manage catalog pricing, stock visibility, import/export actions, and product status." actions={<Button onClick={() => setEditing({ ...emptyProduct, categoryId: db.categories[0]?.id ?? '', warehouseId: db.warehouses[0]?.id ?? 'wh-1' })}>Add Product</Button>} />

      <Card padding={false}>
        <div className="p-5 border-b border-gray-200 flex items-center justify-between gap-3">
          <Input placeholder="Search SKU or product" value={search} onChange={(event) => setSearch(event.target.value)} className="min-w-[280px]" />
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowImport(true)}>Import</Button>
            <Button variant="secondary" onClick={() => toast.success('Export stub triggered for demo.')}>Export</Button>
          </div>
        </div>
        <Table
          columns={[
            { key: 'sku', label: 'SKU' },
            { key: 'name', label: 'Name' },
            { key: 'categoryId', label: 'Category', render: (row) => db.categories.find((category) => category.id === row.categoryId)?.name ?? 'Unknown' },
            { key: 'cost', label: 'Cost', render: (row) => formatCurrency(row.cost) },
            { key: 'price', label: 'Price', render: (row) => formatCurrency(row.price) },
            { key: 'stock', label: 'Stock' },
            { key: 'status', label: 'Status', render: (row) => <Badge variant={statusBadge(row.status)}>{row.status}</Badge> },
            { key: 'actions', label: 'Actions', render: (row) => <div className="flex gap-2"><Button size="xs" variant="secondary" onClick={() => setEditing(row)}>Edit</Button><Button size="xs" variant="outline" onClick={() => saveProduct({ ...row, status: row.status === 'active' ? 'inactive' : 'active' })}>{row.status === 'active' ? 'Deactivate' : 'Activate'}</Button></div> },
          ]}
          data={pagination.pagedItems}
        />
        <Pagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onChange={pagination.setPage} />
      </Card>

      <ProductModal product={editing} onClose={() => setEditing(null)} categories={db.categories.map((item) => ({ value: item.id, label: item.name }))} warehouses={db.warehouses.map((item) => ({ value: item.id, label: item.name }))} onSave={saveProduct} />
      <Modal
        isOpen={showImport}
        onClose={() => {
          setShowImport(false);
          setDemoFileName('');
        }}
        title="Import Products"
        footer={(
          <div className="flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setShowImport(false);
                setDemoFileName('');
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                toast.success(demoFileName ? `${demoFileName} queued for demo import.` : 'Demo import simulated.');
                setShowImport(false);
                setDemoFileName('');
              }}
            >
              Run Demo Import
            </Button>
          </div>
        )}
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-dashed border-primary-200 bg-primary-50/60 p-6">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center text-primary-600 shadow-sm">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-semibold text-gray-900">Upload Excel or CSV</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Demo-only modal. Accepts `.xlsx`, `.xls`, or `.csv` visually, but does not parse or modify data.
                </p>
                <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-primary-200 bg-white px-4 py-2 text-sm font-medium text-primary-700 hover:bg-primary-50 transition-colors">
                  <FileSpreadsheet className="w-4 h-4" />
                  Choose File
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    className="hidden"
                    onChange={(event) => setDemoFileName(event.target.files?.[0]?.name ?? '')}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm font-medium text-gray-700">Selected file</p>
            <p className="mt-1 text-sm text-gray-500">{demoFileName || 'No file selected yet.'}</p>
          </div>
        </div>
      </Modal>
    </div>
  );
};

const ProductModal: React.FC<{
  product: Product | null;
  onClose: () => void;
  onSave: (product: Product) => void;
  categories: Array<{ value: string; label: string }>;
  warehouses: Array<{ value: string; label: string }>;
}> = ({ product, onClose, onSave, categories, warehouses }) => {
  const [draft, setDraft] = useState<Product | null>(product);
  React.useEffect(() => setDraft(product), [product]);
  if (!draft) return null;

  return (
    <Modal
      isOpen={Boolean(product)}
      onClose={onClose}
      title={draft.id ? 'Edit Product' : 'Add Product'}
      footer={<div className="flex justify-end gap-3"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => { onSave(draft); onClose(); }}>Save Product</Button></div>}
    >
      <div className="grid md:grid-cols-2 gap-4">
        <Input label="SKU" value={draft.sku} onChange={(event) => setDraft({ ...draft, sku: event.target.value })} />
        <Input label="Barcode" value={draft.barcode} onChange={(event) => setDraft({ ...draft, barcode: event.target.value })} />
        <Input label="Name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
        <Select label="Category" value={draft.categoryId} onChange={(event) => setDraft({ ...draft, categoryId: event.target.value })} options={categories} />
        <Input label="Cost" type="number" value={String(draft.cost)} onChange={(event) => setDraft({ ...draft, cost: Number(event.target.value) })} />
        <Input label="Price" type="number" value={String(draft.price)} onChange={(event) => setDraft({ ...draft, price: Number(event.target.value) })} />
        <Input label="Stock" type="number" value={String(draft.stock)} onChange={(event) => setDraft({ ...draft, stock: Number(event.target.value) })} />
        <Input label="Reorder Level" type="number" value={String(draft.reorderLevel)} onChange={(event) => setDraft({ ...draft, reorderLevel: Number(event.target.value) })} />
        <Select label="Warehouse" value={draft.warehouseId} onChange={(event) => setDraft({ ...draft, warehouseId: event.target.value })} options={warehouses} />
        <Select label="Status" value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as Product['status'] })} options={[{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]} />
      </div>
    </Modal>
  );
};

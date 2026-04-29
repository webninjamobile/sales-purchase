import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '../../shared/components/Button';
import { Card, PageHeader } from '../../shared/components/Card';
import { Input } from '../../shared/components/Input';
import { Modal } from '../../shared/components/Modal';
import { Pagination, Table } from '../../shared/components/Table';
import { useAppStore } from '../../shared/hooks/useAppStore';
import { usePagination } from '../../shared/hooks/usePagination';
import { formatCurrency } from '../../shared/utils/format';

export const CustomersPage: React.FC = () => {
  const { db, saveCustomer } = useAppStore();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<{ id?: string; name: string; contact: string; email: string } | null>(null);
  const filtered = db.customers.filter((customer) => customer.name.toLowerCase().includes(search.toLowerCase()) || customer.email.toLowerCase().includes(search.toLowerCase()));
  const pagination = usePagination(filtered, 10);

  return (
    <div className="space-y-6">
      <PageHeader title="Customers" subtitle="Customer profiles, contacts, purchase totals, and receivable history." actions={<Button onClick={() => setEditing({ name: '', contact: '', email: '' })}>Add Customer</Button>} />
      <Card padding={false}>
        <div className="p-5 border-b border-gray-200 flex items-center justify-between gap-3">
          <Input placeholder="Search customer" value={search} onChange={(event) => setSearch(event.target.value)} className="min-w-[280px]" />
          <Button variant="outline" onClick={() => toast.success('Customer history is visible through sales, invoices, and payments.')}>View History</Button>
        </div>
        <Table
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'contact', label: 'Contact' },
            { key: 'email', label: 'Email' },
            { key: 'totalPurchases', label: 'Total Purchases', render: (row) => formatCurrency(row.totalPurchases) },
            { key: 'actions', label: 'Actions', render: (row) => <Button size="xs" variant="secondary" onClick={() => setEditing({ id: row.id, name: row.name, contact: row.contact, email: row.email })}>Edit</Button> },
          ]}
          data={pagination.pagedItems}
        />
        <Pagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onChange={pagination.setPage} />
      </Card>
      <EntityModal entity={editing} title="Customer" onClose={() => setEditing(null)} onSave={saveCustomer} />
    </div>
  );
};

const EntityModal: React.FC<{
  entity: { id?: string; name: string; contact: string; email: string } | null;
  title: string;
  onClose: () => void;
  onSave: (payload: { id?: string; name: string; contact: string; email: string }) => void;
}> = ({ entity, title, onClose, onSave }) => {
  const [draft, setDraft] = useState(entity);
  React.useEffect(() => setDraft(entity), [entity]);
  if (!draft) return null;
  return (
    <Modal
      isOpen={Boolean(entity)}
      onClose={onClose}
      title={`${draft.id ? 'Edit' : 'Add'} ${title}`}
      footer={<div className="flex justify-end gap-3"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => { onSave(draft); onClose(); }}>Save</Button></div>}
    >
      <div className="grid gap-4">
        <Input label="Name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
        <Input label="Contact" value={draft.contact} onChange={(event) => setDraft({ ...draft, contact: event.target.value })} />
        <Input label="Email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} />
      </div>
    </Modal>
  );
};

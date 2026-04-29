import React, { useState } from 'react';
import { Badge, statusBadge } from '../../shared/components/Badge';
import { Button } from '../../shared/components/Button';
import { Card, PageHeader } from '../../shared/components/Card';
import { Input, Select } from '../../shared/components/Input';
import { Modal } from '../../shared/components/Modal';
import { Pagination, Table } from '../../shared/components/Table';
import { useAppStore } from '../../shared/hooks/useAppStore';
import { usePagination } from '../../shared/hooks/usePagination';
import type { User } from '../../shared/types';
import { formatDate } from '../../shared/utils/format';

const blankUser: User = {
  id: '',
  name: '',
  email: '',
  password: 'password',
  role: 'viewer',
  locationId: 'wh-1',
  status: 'active',
  phone: '',
  createdAt: new Date().toISOString(),
};

export const UsersPage: React.FC = () => {
  const { db, saveUser } = useAppStore();
  const [editing, setEditing] = useState<User | null>(null);
  const pagination = usePagination(db.users, 10);
  return (
    <div className="space-y-6">
      <PageHeader title="Users and Roles" subtitle="Role-based access demo for admin, sales staff, purchasing staff, managers, and viewers." actions={<Button onClick={() => setEditing({ ...blankUser, locationId: db.warehouses[0]?.id ?? 'wh-1' })}>Add User</Button>} />
      <Card padding={false}>
        <Table
          columns={[
            { key: 'name', label: 'Name' },
            { key: 'email', label: 'Email' },
            { key: 'role', label: 'Role' },
            { key: 'status', label: 'Status', render: (row) => <Badge variant={statusBadge(row.status)}>{row.status}</Badge> },
            { key: 'createdAt', label: 'Created', render: (row) => formatDate(row.createdAt) },
            { key: 'actions', label: 'Actions', render: (row) => <Button size="xs" variant="secondary" onClick={() => setEditing(row)}>Edit</Button> },
          ]}
          data={pagination.pagedItems}
        />
        <Pagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onChange={pagination.setPage} />
      </Card>
      <UserModal user={editing} onClose={() => setEditing(null)} onSave={saveUser} warehouses={db.warehouses.map((item) => ({ value: item.id, label: item.name }))} />
    </div>
  );
};

const UserModal: React.FC<{ user: User | null; onClose: () => void; onSave: (user: User) => void; warehouses: Array<{ value: string; label: string }> }> = ({ user, onClose, onSave, warehouses }) => {
  const [draft, setDraft] = useState(user);
  React.useEffect(() => setDraft(user), [user]);
  if (!draft) return null;
  return (
    <Modal isOpen={Boolean(user)} onClose={onClose} title={`${draft.id ? 'Edit' : 'Add'} User`} footer={<div className="flex justify-end gap-3"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => { onSave({ ...draft, id: draft.id || `user-${Date.now()}` }); onClose(); }}>Save User</Button></div>}>
      <div className="grid md:grid-cols-2 gap-4">
        <Input label="Name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
        <Input label="Email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} />
        <Input label="Phone" value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} />
        <Input label="Password" value={draft.password} onChange={(event) => setDraft({ ...draft, password: event.target.value })} />
        <Select label="Role" value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value as User['role'] })} options={[{ value: 'admin', label: 'Admin' }, { value: 'sales_staff', label: 'Sales Staff' }, { value: 'purchasing_staff', label: 'Purchasing Staff' }, { value: 'manager', label: 'Manager' }, { value: 'viewer', label: 'Viewer' }]} />
        <Select label="Location" value={draft.locationId} onChange={(event) => setDraft({ ...draft, locationId: event.target.value })} options={warehouses} />
      </div>
    </Modal>
  );
};

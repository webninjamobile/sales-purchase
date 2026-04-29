import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Badge, statusBadge } from '../../shared/components/Badge';
import { Button } from '../../shared/components/Button';
import { Card, PageHeader } from '../../shared/components/Card';
import { Input } from '../../shared/components/Input';
import { Pagination, Table } from '../../shared/components/Table';
import { useAppStore } from '../../shared/hooks/useAppStore';
import { usePagination } from '../../shared/hooks/usePagination';
import { formatCurrency, formatDate } from '../../shared/utils/format';

export const PaymentsPage: React.FC = () => {
  const { db, voidPayment } = useAppStore();
  const [search, setSearch] = useState('');
  const filtered = db.payments.filter((payment) => payment.paymentNumber.toLowerCase().includes(search.toLowerCase()) || payment.reference.toLowerCase().includes(search.toLowerCase()));
  const pagination = usePagination(filtered, 10);

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" subtitle="Sale and purchase payment records with reference numbers, methods, and void controls." />
      <Card padding={false}>
        <div className="p-5 border-b border-gray-200">
          <Input placeholder="Search payment or reference" value={search} onChange={(event) => setSearch(event.target.value)} className="max-w-sm" />
        </div>
        <Table
          columns={[
            { key: 'paymentNumber', label: 'Payment #' },
            { key: 'reference', label: 'Reference' },
            { key: 'type', label: 'Type' },
            { key: 'amount', label: 'Amount', render: (row) => formatCurrency(row.amount) },
            { key: 'method', label: 'Method' },
            { key: 'date', label: 'Date', render: (row) => formatDate(row.date) },
            { key: 'status', label: 'Status', render: (row) => <Badge variant={statusBadge(row.status)}>{row.status}</Badge> },
            { key: 'actions', label: 'Actions', render: (row) => <div className="flex gap-2"><Button size="xs" variant="secondary" onClick={() => toast.success(`Viewing ${row.paymentNumber}`)}>View</Button><Button size="xs" variant="danger" onClick={() => voidPayment(row.id)}>Void</Button></div> },
          ]}
          data={pagination.pagedItems}
        />
        <Pagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onChange={pagination.setPage} />
      </Card>
    </div>
  );
};

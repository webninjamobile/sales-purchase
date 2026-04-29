import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Badge, statusBadge } from '../../shared/components/Badge';
import { Button } from '../../shared/components/Button';
import { Card, PageHeader } from '../../shared/components/Card';
import { Input, Select } from '../../shared/components/Input';
import { Modal } from '../../shared/components/Modal';
import { Pagination, Table } from '../../shared/components/Table';
import { formatCurrency, formatDate } from '../../shared/utils/format';
import { useAppStore } from '../../shared/hooks/useAppStore';
import { usePagination } from '../../shared/hooks/usePagination';

export const InvoicesPage: React.FC = () => {
  const { db, createInvoiceFromOrder, markInvoicePaid } = useAppStore();
  const [search, setSearch] = useState('');
  const [showMarkPaid, setShowMarkPaid] = useState<string | null>(null);
  const [method, setMethod] = useState<'cash' | 'card' | 'e_wallet' | 'bank_transfer' | 'split'>('bank_transfer');
  const [reference, setReference] = useState('');

  const filtered = db.invoices.filter((invoice) => (
    invoice.invoiceNumber.toLowerCase().includes(search.toLowerCase())
    || invoice.customerName.toLowerCase().includes(search.toLowerCase())
  ));
  const pagination = usePagination(filtered, 10);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        subtitle="Track invoice issuance, due dates, payment status, and print-ready billing records."
        actions={<Button onClick={() => db.salesOrders[0] && createInvoiceFromOrder(db.salesOrders[0].id)}>Create Invoice</Button>}
      />

      <Card padding={false}>
        <div className="p-5 border-b border-gray-200 flex items-center justify-between gap-3">
          <Input placeholder="Search invoice or customer" value={search} onChange={(event) => setSearch(event.target.value)} className="min-w-[280px]" />
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => toast.success('Invoice send demo triggered.')}>Send Invoice</Button>
            <Button variant="secondary" onClick={() => window.print()}>Print</Button>
          </div>
        </div>
        <Table
          columns={[
            { key: 'invoiceNumber', label: 'Invoice #' },
            { key: 'customerName', label: 'Customer' },
            { key: 'amount', label: 'Amount', render: (row) => formatCurrency(row.amount) },
            { key: 'dueDate', label: 'Due Date', render: (row) => formatDate(row.dueDate) },
            { key: 'status', label: 'Status', render: (row) => <Badge variant={statusBadge(row.status)}>{row.status}</Badge> },
            {
              key: 'actions',
              label: 'Actions',
              render: (row) => (
                <div className="flex gap-2">
                  <Button size="xs" variant="success" onClick={() => setShowMarkPaid(row.id)}>Mark Paid</Button>
                  <Button size="xs" variant="outline" onClick={() => window.print()}>Print</Button>
                </div>
              ),
            },
          ]}
          data={pagination.pagedItems}
        />
        <Pagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onChange={pagination.setPage} />
      </Card>

      <Modal
        isOpen={Boolean(showMarkPaid)}
        onClose={() => setShowMarkPaid(null)}
        title="Mark Invoice Paid"
        footer={(
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowMarkPaid(null)}>Cancel</Button>
            <Button
              onClick={() => {
                if (!showMarkPaid) return;
                markInvoicePaid(showMarkPaid, method, reference);
                setReference('');
                setShowMarkPaid(null);
              }}
            >
              Confirm Payment
            </Button>
          </div>
        )}
      >
        <div className="grid md:grid-cols-2 gap-4">
          <Select
            label="Payment Method"
            value={method}
            onChange={(event) => setMethod(event.target.value as typeof method)}
            options={[
              { value: 'cash', label: 'Cash' },
              { value: 'card', label: 'Card' },
              { value: 'e_wallet', label: 'E-wallet' },
              { value: 'bank_transfer', label: 'Bank Transfer' },
              { value: 'split', label: 'Split Payment' },
            ]}
          />
          <Input label="Reference" value={reference} onChange={(event) => setReference(event.target.value)} placeholder="Bank or gateway reference" />
        </div>
      </Modal>
    </div>
  );
};

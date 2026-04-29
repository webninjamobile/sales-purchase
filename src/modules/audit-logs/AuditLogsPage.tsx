import React, { useState } from 'react';
import { Card, PageHeader } from '../../shared/components/Card';
import { Input } from '../../shared/components/Input';
import { Pagination, Table } from '../../shared/components/Table';
import { useAppStore } from '../../shared/hooks/useAppStore';
import { usePagination } from '../../shared/hooks/usePagination';
import { formatDateTime } from '../../shared/utils/format';

export const AuditLogsPage: React.FC = () => {
  const { db } = useAppStore();
  const [search, setSearch] = useState('');
  const filtered = db.auditLogs.filter((log) => log.user.toLowerCase().includes(search.toLowerCase()) || log.module.toLowerCase().includes(search.toLowerCase()) || log.action.toLowerCase().includes(search.toLowerCase()));
  const pagination = usePagination(filtered, 12);
  return (
    <div className="space-y-6">
      <PageHeader title="Audit Logs" subtitle="Time-stamped activity records across authentication, orders, inventory, payments, and settings." />
      <Card padding={false}>
        <div className="p-5 border-b border-gray-200">
          <Input placeholder="Search user, action, or module" value={search} onChange={(event) => setSearch(event.target.value)} className="max-w-sm" />
        </div>
        <Table
          columns={[
            { key: 'date', label: 'Date', render: (row) => formatDateTime(row.date) },
            { key: 'user', label: 'User' },
            { key: 'action', label: 'Action' },
            { key: 'module', label: 'Module' },
            { key: 'oldValue', label: 'Old Value' },
            { key: 'newValue', label: 'New Value' },
          ]}
          data={pagination.pagedItems}
        />
        <Pagination page={pagination.page} pageSize={pagination.pageSize} total={pagination.total} onChange={pagination.setPage} />
      </Card>
    </div>
  );
};

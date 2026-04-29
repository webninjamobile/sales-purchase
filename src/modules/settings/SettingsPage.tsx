import React, { useState } from 'react';
import { Button } from '../../shared/components/Button';
import { Card, PageHeader } from '../../shared/components/Card';
import { Input, Select } from '../../shared/components/Input';
import { useAppStore } from '../../shared/hooks/useAppStore';

export const SettingsPage: React.FC = () => {
  const { db, updateSettings, resetDemo } = useAppStore();
  const [draft, setDraft] = useState(db.settings);

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="Company info, tax, payments, numbering, and inventory rules for the demo environment." actions={<><Button variant="outline" onClick={resetDemo}>Reset Demo Data</Button><Button onClick={() => updateSettings(draft)}>Save Settings</Button></>} />
      <div className="grid xl:grid-cols-2 gap-6">
        <Card className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Company Info</h3>
          <Input label="Company Name" value={draft.companyName} onChange={(event) => setDraft({ ...draft, companyName: event.target.value })} />
          <Input label="Tax Rate (%)" type="number" value={String(draft.taxRate)} onChange={(event) => setDraft({ ...draft, taxRate: Number(event.target.value) })} />
          <Input label="Payment Terms (Days)" type="number" value={String(draft.paymentTermsDays)} onChange={(event) => setDraft({ ...draft, paymentTermsDays: Number(event.target.value) })} />
          <Input label="Currency Symbol" value={draft.currencySymbol} onChange={(event) => setDraft({ ...draft, currencySymbol: event.target.value })} />
          <Select label="Default Warehouse" value={draft.defaultWarehouseId} onChange={(event) => setDraft({ ...draft, defaultWarehouseId: event.target.value })} options={db.warehouses.map((item) => ({ value: item.id, label: item.name }))} />
        </Card>
        <Card className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Inventory Rules</h3>
          <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={draft.inventoryRules.allowNegativeStock} onChange={(event) => setDraft({ ...draft, inventoryRules: { ...draft.inventoryRules, allowNegativeStock: event.target.checked } })} /> Allow negative stock</label>
          <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={draft.inventoryRules.autoReserveOnOrder} onChange={(event) => setDraft({ ...draft, inventoryRules: { ...draft.inventoryRules, autoReserveOnOrder: event.target.checked } })} /> Auto reserve on order</label>
          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Number sequences are generated automatically for orders, invoices, receipts, returns, and payments.</p>
          </div>
        </Card>
      </div>
    </div>
  );
};

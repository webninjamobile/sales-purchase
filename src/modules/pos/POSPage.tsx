import React, { useState } from 'react';
import { Minus, Plus, Search, ShoppingBag, Trash2 } from 'lucide-react';
import { Badge } from '../../shared/components/Badge';
import { Button } from '../../shared/components/Button';
import { Card, PageHeader } from '../../shared/components/Card';
import { Input, Select } from '../../shared/components/Input';
import { Modal } from '../../shared/components/Modal';
import { formatCurrency } from '../../shared/utils/format';
import { useAppStore } from '../../shared/hooks/useAppStore';

export const POSPage: React.FC = () => {
  const {
    db,
    cart,
    cartCustomerId,
    heldOrders,
    setCartCustomer,
    addToCart,
    updateCartDiscount,
    updateCartQuantity,
    clearCart,
    holdOrder,
    resumeOrder,
    checkoutCart,
  } = useAppStore();

  const [categoryId, setCategoryId] = useState('all');
  const [search, setSearch] = useState('');
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'e_wallet' | 'bank_transfer' | 'split'>('cash');
  const [amountPaid, setAmountPaid] = useState('');
  const [reference, setReference] = useState('');

  const products = db.products.filter((product) => (
    product.status === 'active'
    && (categoryId === 'all' || product.categoryId === categoryId)
    && product.name.toLowerCase().includes(search.toLowerCase())
  ));
  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const discount = cart.reduce((sum, item) => sum + item.discount, 0);
  const tax = subtotal * 0.12;
  const total = subtotal + tax;

  return (
    <div className="space-y-6">
      <PageHeader
        title="POS Terminal"
        subtitle="Fast cashier workflow with hold/resume, customer tagging, and instant inventory deduction."
        actions={(
          <>
            <Button variant="secondary" onClick={holdOrder}>Hold Order</Button>
            <Button variant="outline" onClick={() => heldOrders[0] && resumeOrder(heldOrders[0].id)}>Resume Order</Button>
            <Button onClick={() => setShowPayment(true)}>Pay</Button>
          </>
        )}
      />

      <div className="grid xl:grid-cols-[1.4fr_0.9fr] gap-6">
        <Card className="space-y-5">
          <div className="grid md:grid-cols-[1fr_220px] gap-4">
            <Input label="Product Search" placeholder="Search by product or barcode" value={search} onChange={(event) => setSearch(event.target.value)} icon={<Search className="w-4 h-4" />} />
            <Select
              label="Category"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              options={[
                { value: 'all', label: 'All categories' },
                ...db.categories.map((category) => ({ value: category.id, label: category.name })),
              ]}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {db.categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setCategoryId(category.id)}
                className={`rounded-full px-3 py-1.5 text-sm border transition-colors ${
                  categoryId === category.id
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-primary-300'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {products.slice(0, 24).map((product) => (
              <button
                key={product.id}
                onClick={() => addToCart(product)}
                className="rounded-2xl border border-gray-200 p-4 text-left hover:border-primary-300 hover:shadow-md transition-all bg-gradient-to-br from-white to-gray-50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{product.name}</p>
                    <p className="text-xs text-gray-500 mt-1">{product.sku}</p>
                  </div>
                  <Badge variant={product.stock <= product.reorderLevel ? 'warning' : 'success'}>
                    {product.stock} in stock
                  </Badge>
                </div>
                <div className="mt-6 flex items-center justify-between">
                  <p className="text-lg font-bold text-gray-900">{formatCurrency(product.price)}</p>
                  <span className="text-xs text-gray-500">Cost {formatCurrency(product.cost)}</span>
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card className="flex flex-col">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Current Cart</p>
              <h3 className="text-xl font-bold text-gray-900 mt-1">{cart.length} lines</h3>
            </div>
            <Button variant="ghost" size="sm" icon={<Trash2 className="w-4 h-4" />} onClick={clearCart}>
              Clear Cart
            </Button>
          </div>

          <div className="mt-4">
            <Select
              label="Customer"
              value={cartCustomerId ?? ''}
              onChange={(event) => setCartCustomer(event.target.value || undefined)}
              options={[
                { value: '', label: 'Walk-in Customer' },
                ...db.customers.map((customer) => ({ value: customer.id, label: customer.name })),
              ]}
            />
          </div>

          <div className="mt-5 flex-1 space-y-3 overflow-y-auto pr-1">
            {cart.length === 0 && (
              <div className="rounded-2xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
                Select products to start a sale.
              </div>
            )}

            {cart.map((item) => (
              <div key={item.productId} className="rounded-2xl border border-gray-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500 mt-1">{item.sku}</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">{formatCurrency(item.subtotal)}</p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateCartQuantity(item.productId, item.quantity - 1)} className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50">
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <button onClick={() => updateCartQuantity(item.productId, item.quantity + 1)} className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50">
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="w-28">
                    <Input
                      value={String(item.discount)}
                      onChange={(event) => updateCartDiscount(item.productId, Number(event.target.value || 0))}
                      placeholder="Discount"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl bg-gray-50 border border-gray-200 p-4 space-y-3">
            <SummaryRow label="Subtotal" value={formatCurrency(subtotal)} />
            <SummaryRow label="Tax" value={formatCurrency(tax)} />
            <SummaryRow label="Discount" value={formatCurrency(discount)} />
            <SummaryRow label="Total" value={formatCurrency(total)} emphasize />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button variant="outline" onClick={holdOrder}>Hold Order</Button>
            <Button onClick={() => setShowPayment(true)} disabled={cart.length === 0}>Pay</Button>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Held Orders</h3>
            <p className="text-sm text-gray-500 mt-1">Resume suspended transactions without rebuilding the cart.</p>
          </div>
          <ShoppingBag className="w-5 h-5 text-gray-400" />
        </div>
        <div className="mt-4 grid md:grid-cols-3 gap-4">
          {heldOrders.length === 0 && <p className="text-sm text-gray-500">No held orders.</p>}
          {heldOrders.map((order) => (
            <button key={order.id} onClick={() => resumeOrder(order.id)} className="rounded-2xl border border-gray-200 p-4 text-left hover:border-primary-300 hover:bg-primary-50 transition-colors">
              <p className="font-semibold text-gray-900">{order.customerName}</p>
              <p className="text-sm text-gray-500 mt-1">{order.items.length} line items</p>
            </button>
          ))}
        </div>
      </Card>

      <Modal
        isOpen={showPayment}
        onClose={() => setShowPayment(false)}
        title="Process Payment"
        footer={(
          <div className="flex items-center justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowPayment(false)}>Cancel</Button>
            <Button
              onClick={() => {
                checkoutCart({
                  amountPaid: Number(amountPaid || total),
                  paymentMethod,
                  reference,
                  splits: paymentMethod === 'split'
                    ? [
                        { method: 'cash', amount: total * 0.5 },
                        { method: 'card', amount: total * 0.5, reference: reference || 'SPLIT-REF' },
                      ]
                    : undefined,
                });
                setAmountPaid('');
                setReference('');
                setShowPayment(false);
              }}
            >
              Confirm Payment
            </Button>
          </div>
        )}
      >
        <div className="grid md:grid-cols-2 gap-4">
          <Select
            label="Method"
            value={paymentMethod}
            onChange={(event) => setPaymentMethod(event.target.value as typeof paymentMethod)}
            options={[
              { value: 'cash', label: 'Cash' },
              { value: 'card', label: 'Card' },
              { value: 'e_wallet', label: 'E-wallet' },
              { value: 'bank_transfer', label: 'Bank Transfer' },
              { value: 'split', label: 'Split Payment' },
            ]}
          />
          <Input label="Amount Paid" type="number" value={amountPaid} onChange={(event) => setAmountPaid(event.target.value)} placeholder={String(total)} />
          <Input label="Reference Number" value={reference} onChange={(event) => setReference(event.target.value)} placeholder="Optional reference" />
          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Change</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {formatCurrency(Math.max(Number(amountPaid || total) - total, 0))}
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
};

const SummaryRow: React.FC<{ label: string; value: string; emphasize?: boolean }> = ({ label, value, emphasize }) => (
  <div className="flex items-center justify-between">
    <span className={`text-sm ${emphasize ? 'font-semibold text-gray-900' : 'text-gray-500'}`}>{label}</span>
    <span className={`${emphasize ? 'text-xl font-bold text-gray-900' : 'text-sm font-medium text-gray-700'}`}>{value}</span>
  </div>
);

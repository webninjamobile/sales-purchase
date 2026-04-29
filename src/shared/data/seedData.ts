import type {
  AuditLog,
  Category,
  Customer,
  Database,
  InventoryMovement,
  Invoice,
  LineItem,
  PaymentRecord,
  Product,
  PurchaseOrder,
  ReturnRecord,
  SalesOrder,
  SalesTransaction,
  Supplier,
  User,
  Warehouse,
} from '../types';

const now = Date.now();
const ago = (days: number, hours = 0) => new Date(now - days * 86400000 - hours * 3600000).toISOString();

const warehouses: Warehouse[] = [
  { id: 'wh-1', name: 'Main Store', type: 'store', address: 'Makati City' },
  { id: 'wh-2', name: 'North Warehouse', type: 'warehouse', address: 'Quezon City' },
  { id: 'wh-3', name: 'South Warehouse', type: 'warehouse', address: 'Paranaque City' },
];

const categories: Category[] = [
  { id: 'cat-1', name: 'Beverages', description: 'Ready-to-drink items', status: 'active' },
  { id: 'cat-2', name: 'Snacks', description: 'Packaged snack items', status: 'active' },
  { id: 'cat-3', name: 'Pantry', description: 'Kitchen and pantry staples', status: 'active' },
  { id: 'cat-4', name: 'Frozen', description: 'Frozen goods', status: 'active' },
  { id: 'cat-5', name: 'Dairy', description: 'Milk and dairy', status: 'active' },
  { id: 'cat-6', name: 'Bakery', description: 'Baked goods', status: 'active' },
  { id: 'cat-7', name: 'Personal Care', description: 'Health and hygiene', status: 'active' },
  { id: 'cat-8', name: 'Household', description: 'Cleaning supplies', status: 'active' },
  { id: 'cat-9', name: 'Office', description: 'Office consumables', status: 'active' },
  { id: 'cat-10', name: 'Electronics', description: 'Small devices and accessories', status: 'active' },
];

const productCatalog = [
  ['Sparkling Water 500ml', 12, 22, 'cat-1'],
  ['Cold Brew Coffee', 48, 85, 'cat-1'],
  ['Orange Juice 1L', 55, 92, 'cat-1'],
  ['Green Tea Bottle', 18, 32, 'cat-1'],
  ['Energy Drink 330ml', 36, 60, 'cat-1'],
  ['Sea Salt Chips', 24, 45, 'cat-2'],
  ['Cheese Crackers', 20, 38, 'cat-2'],
  ['Chocolate Cookies', 30, 55, 'cat-2'],
  ['Trail Mix Pack', 42, 70, 'cat-2'],
  ['Pretzel Twists', 18, 34, 'cat-2'],
  ['Jasmine Rice 5kg', 235, 305, 'cat-3'],
  ['Cooking Oil 1L', 88, 128, 'cat-3'],
  ['Soy Sauce 750ml', 30, 48, 'cat-3'],
  ['Pasta 500g', 38, 65, 'cat-3'],
  ['Canned Tuna', 40, 68, 'cat-3'],
  ['Chicken Nuggets 1kg', 145, 215, 'cat-4'],
  ['Frozen Fries 1kg', 88, 140, 'cat-4'],
  ['Frozen Dumplings', 105, 158, 'cat-4'],
  ['Vanilla Ice Cream 1L', 112, 175, 'cat-4'],
  ['Pizza Margherita', 175, 260, 'cat-4'],
  ['Fresh Milk 1L', 70, 110, 'cat-5'],
  ['Greek Yogurt Cup', 42, 68, 'cat-5'],
  ['Butter 225g', 96, 142, 'cat-5'],
  ['Cheddar Block', 125, 185, 'cat-5'],
  ['Cream Cheese Tub', 115, 168, 'cat-5'],
  ['Whole Wheat Bread', 48, 75, 'cat-6'],
  ['Butter Croissant', 22, 36, 'cat-6'],
  ['Blueberry Muffin', 28, 44, 'cat-6'],
  ['Banana Loaf', 58, 88, 'cat-6'],
  ['Dinner Rolls Pack', 35, 55, 'cat-6'],
  ['Shampoo 250ml', 92, 142, 'cat-7'],
  ['Conditioner 250ml', 88, 136, 'cat-7'],
  ['Toothpaste 150g', 50, 82, 'cat-7'],
  ['Hand Soap Refill', 60, 95, 'cat-7'],
  ['Body Wash 500ml', 95, 148, 'cat-7'],
  ['Dishwashing Liquid', 55, 84, 'cat-8'],
  ['Laundry Detergent 1kg', 98, 150, 'cat-8'],
  ['Surface Cleaner Spray', 72, 118, 'cat-8'],
  ['Trash Bags XL', 48, 78, 'cat-8'],
  ['Tissue Rolls 12pcs', 138, 210, 'cat-8'],
  ['A4 Copy Paper', 170, 245, 'cat-9'],
  ['Blue Ballpen Box', 78, 120, 'cat-9'],
  ['Sticky Notes Set', 45, 72, 'cat-9'],
  ['Stapler Medium', 82, 126, 'cat-9'],
  ['Marker Set', 92, 138, 'cat-9'],
  ['USB-C Cable', 105, 180, 'cat-10'],
  ['Wireless Mouse', 235, 390, 'cat-10'],
  ['Power Bank 10000mAh', 420, 680, 'cat-10'],
  ['LED Desk Lamp', 260, 430, 'cat-10'],
  ['AA Batteries 4-pack', 46, 74, 'cat-10'],
] as const;

export const seedProducts: Product[] = productCatalog.map(([name, cost, price, categoryId], index) => ({
  id: `prod-${index + 1}`,
  sku: `SKU-${String(index + 1).padStart(4, '0')}`,
  barcode: `88000000${String(index + 1).padStart(5, '0')}`,
  name,
  categoryId,
  cost,
  price,
  stock: 20 + (index % 7) * 9 + Math.floor(index / 3),
  reserved: index % 4,
  reorderLevel: 12 + (index % 5) * 4,
  warehouseId: warehouses[index % warehouses.length].id,
  status: 'active',
  updatedAt: ago(index % 9),
}));

const customerNames = [
  'Arielle Foods', 'Northline Retail', 'Harbor Mart', 'Crest Cafe', 'Golden Leaf Market',
  'Southview Office', 'Beacon Pharmacy', 'Oakridge Supplies', 'Nova Wellness', 'Mesa Traders',
  'Apex Bistro', 'Brightlane Mini Mart', 'Sunport Kiosk', 'Cedar Living', 'Vantage Co.',
  'Allied Labs', 'Blueport Retail', 'Prime Bistro', 'Metro Pantry', 'Fieldstone Group',
  'Dovetail Ventures', 'Summit Trade', 'Luna Cafe', 'Mosaic Retail', 'Evergreen Stores',
  'Stratus Foods', 'Peak Logistics', 'Hillside Mart', 'Anchor House', 'Radiant Wellness',
];

export const seedCustomers: Customer[] = customerNames.map((name, index) => ({
  id: `cust-${index + 1}`,
  name,
  contact: `0917${String(2000000 + index * 1234).slice(0, 7)}`,
  email: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '.') }@mail.com`,
  totalPurchases: 12000 + index * 1850,
  outstandingReceivables: index % 4 === 0 ? 1800 + index * 80 : 0,
  createdAt: ago(90 - index),
}));

const supplierNames = [
  'Blue Ridge Distribution', 'Pacific Source Trading', 'Northstar Imports', 'Urban Fresh Supply',
  'Delta Packaging', 'Prime Beverage Co.', 'Unified Merchants', 'Silverline Traders',
  'Vertex Essentials', 'Horizon Foods', 'Capital Hardware', 'Summit Dairy',
  'Everline Frozen Goods', 'Metro Office Source', 'Noble Care Essentials', 'Atlas Home Supply',
  'Vita Pantry Wholesale', 'Core Electronics Depot', 'Peak Bakery Supply', 'Harbor Cleaning Goods',
];

export const seedSuppliers: Supplier[] = supplierNames.map((name, index) => ({
  id: `sup-${index + 1}`,
  name,
  contact: `0928${String(1000000 + index * 2468).slice(0, 7)}`,
  email: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '.') }@supply.com`,
  totalOrders: 6 + (index % 8),
  outstandingPayables: index % 3 === 0 ? 4200 + index * 210 : 0,
  createdAt: ago(120 - index),
}));

export const seedUsers: User[] = [
  { id: 'user-1', name: 'System Admin', email: 'admin@app.com', password: 'password', role: 'admin', locationId: 'wh-1', status: 'active', phone: '09170000001', createdAt: ago(120), lastLogin: ago(0) },
  { id: 'user-2', name: 'Sales Lead', email: 'sales@app.com', password: 'password', role: 'sales_staff', locationId: 'wh-1', status: 'active', phone: '09170000002', createdAt: ago(110), lastLogin: ago(1) },
  { id: 'user-3', name: 'Purchasing Lead', email: 'purchasing@app.com', password: 'password', role: 'purchasing_staff', locationId: 'wh-2', status: 'active', phone: '09170000003', createdAt: ago(110), lastLogin: ago(1) },
  { id: 'user-4', name: 'Operations Manager', email: 'manager@app.com', password: 'password', role: 'manager', locationId: 'wh-1', status: 'active', phone: '09170000004', createdAt: ago(100), lastLogin: ago(2) },
  { id: 'user-5', name: 'Accounts Viewer', email: 'viewer@app.com', password: 'password', role: 'viewer', locationId: 'wh-1', status: 'active', phone: '09170000005', createdAt: ago(90), lastLogin: ago(3) },
  { id: 'user-6', name: 'POS Cashier A', email: 'pos.a@app.com', password: 'password', role: 'sales_staff', locationId: 'wh-1', status: 'active', phone: '09170000006', createdAt: ago(80), lastLogin: ago(0, 2) },
  { id: 'user-7', name: 'POS Cashier B', email: 'pos.b@app.com', password: 'password', role: 'sales_staff', locationId: 'wh-1', status: 'active', phone: '09170000007', createdAt: ago(80), lastLogin: ago(0, 3) },
  { id: 'user-8', name: 'Warehouse Buyer', email: 'buyer@app.com', password: 'password', role: 'purchasing_staff', locationId: 'wh-2', status: 'active', phone: '09170000008', createdAt: ago(70), lastLogin: ago(2) },
  { id: 'user-9', name: 'Store Supervisor', email: 'supervisor@app.com', password: 'password', role: 'manager', locationId: 'wh-1', status: 'active', phone: '09170000009', createdAt: ago(60), lastLogin: ago(0, 5) },
  { id: 'user-10', name: 'Warehouse Viewer', email: 'warehouse.viewer@app.com', password: 'password', role: 'viewer', locationId: 'wh-2', status: 'inactive', phone: '09170000010', createdAt: ago(55), lastLogin: ago(14) },
];

function buildLineItems(seedIndex: number, count: number): LineItem[] {
  return Array.from({ length: count }, (_, offset) => {
    const product = seedProducts[(seedIndex + offset) % seedProducts.length];
    const quantity = 1 + ((seedIndex + offset) % 4);
    const discount = offset % 2 === 0 ? 0 : product.price * 0.05;
    const subtotal = quantity * product.price - discount;
    return {
      productId: product.id,
      sku: product.sku,
      name: product.name,
      quantity,
      unitPrice: product.price,
      discount,
      taxRate: 0.12,
      subtotal,
    };
  });
}

export const seedSalesTransactions: SalesTransaction[] = Array.from({ length: 100 }, (_, index) => {
  const items = buildLineItems(index, 1 + (index % 4));
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const discount = items.reduce((sum, item) => sum + item.discount, 0);
  const tax = subtotal * 0.12;
  const total = subtotal + tax;
  const customer = seedCustomers[index % seedCustomers.length];
  const user = seedUsers[(index % 3) + 1];
  const methods = ['cash', 'card', 'e_wallet'] as const;
  const paymentMethod = methods[index % methods.length];

  return {
    id: `sale-${index + 1}`,
    receiptNumber: `RCT-2026-${String(index + 1).padStart(4, '0')}`,
    customerId: customer.id,
    customerName: customer.name,
    userId: user.id,
    userName: user.name,
    warehouseId: warehouses[index % warehouses.length].id,
    items,
    subtotal,
    tax,
    discount,
    total,
    amountPaid: paymentMethod === 'cash' ? total + 100 : total,
    change: paymentMethod === 'cash' ? 100 : 0,
    paymentMethod,
    paymentReference: paymentMethod === 'cash' ? '' : `REF-${3000 + index}`,
    createdAt: ago(index % 30, index % 8),
  };
});

export const seedSalesOrders: SalesOrder[] = Array.from({ length: 30 }, (_, index) => {
  const items = buildLineItems(index + 8, 2 + (index % 3));
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const discount = items.reduce((sum, item) => sum + item.discount, 0);
  const tax = subtotal * 0.12;
  const total = subtotal + tax;
  const statuses: SalesOrder['status'][] = ['draft', 'confirmed', 'paid', 'cancelled'];
  const paymentStatuses: SalesOrder['paymentStatus'][] = ['unpaid', 'partial', 'paid', 'unpaid'];
  const customer = seedCustomers[(index + 4) % seedCustomers.length];

  return {
    id: `so-${index + 1}`,
    orderNumber: `SO-2026-${String(index + 1).padStart(4, '0')}`,
    customerId: customer.id,
    customerName: customer.name,
    createdAt: ago(index % 20, index % 7),
    status: statuses[index % statuses.length],
    paymentStatus: paymentStatuses[index % paymentStatuses.length],
    items,
    subtotal,
    tax,
    discount,
    total,
    notes: index % 2 === 0 ? 'Priority fulfillment requested.' : '',
  };
});

export const seedInvoices: Invoice[] = seedSalesOrders.slice(0, 24).map((order, index) => ({
  id: `inv-${index + 1}`,
  invoiceNumber: `INV-2026-${String(index + 1).padStart(4, '0')}`,
  salesOrderId: order.id,
  customerId: order.customerId,
  customerName: order.customerName,
  amount: order.total,
  dueDate: ago(-5 + (index % 12)),
  status: index % 5 === 0 ? 'paid' : index % 4 === 0 ? 'overdue' : index % 3 === 0 ? 'partial' : 'pending',
  createdAt: order.createdAt,
}));

export const seedPurchaseOrders: PurchaseOrder[] = Array.from({ length: 30 }, (_, index) => {
  const supplier = seedSuppliers[index % seedSuppliers.length];
  const items = Array.from({ length: 2 + (index % 3) }, (_, offset) => {
    const product = seedProducts[(index * 2 + offset) % seedProducts.length];
    const quantity = 6 + ((index + offset) % 8) * 2;
    const receivedQuantity = index % 5 === 0 ? Math.max(quantity - 4, 0) : index % 4 === 0 ? quantity : 0;
    return {
      productId: product.id,
      sku: product.sku,
      name: product.name,
      quantity,
      receivedQuantity,
      unitCost: product.cost,
      subtotal: quantity * product.cost,
    };
  });
  const total = items.reduce((sum, item) => sum + item.subtotal, 0);
  const statuses: PurchaseOrder['status'][] = ['draft', 'approved', 'partially_received', 'received', 'cancelled'];

  return {
    id: `po-${index + 1}`,
    poNumber: `PO-2026-${String(index + 1).padStart(4, '0')}`,
    supplierId: supplier.id,
    supplierName: supplier.name,
    orderDate: ago(index % 25, index % 5),
    expectedDate: ago(-(index % 10)),
    status: statuses[index % statuses.length],
    items,
    total,
    notes: index % 3 === 0 ? 'Partial delivery acceptable.' : '',
  };
});

export const seedPayments: PaymentRecord[] = Array.from({ length: 20 }, (_, index) => {
  const isSale = index % 3 !== 0;
  const relatedSale = seedSalesTransactions[index];
  const relatedPo = seedPurchaseOrders[index];

  return {
    id: `pay-${index + 1}`,
    paymentNumber: `PAY-2026-${String(index + 1).padStart(4, '0')}`,
    reference: `RF-${7000 + index}`,
    type: isSale ? 'sale' : 'purchase',
    relatedId: isSale ? relatedSale.id : relatedPo.id,
    amount: isSale ? relatedSale.total : relatedPo.total * 0.5,
    method: index % 4 === 0 ? 'bank_transfer' : index % 3 === 0 ? 'card' : 'cash',
    status: index % 6 === 0 ? 'voided' : 'completed',
    date: ago(index % 18, index % 6),
  };
});

export const seedReturns: ReturnRecord[] = Array.from({ length: 15 }, (_, index) => {
  const product = seedProducts[(index * 3) % seedProducts.length];
  const statuses: ReturnRecord['status'][] = ['pending', 'approved', 'rejected', 'restocked'];
  const reasons: ReturnRecord['reason'][] = ['damaged', 'wrong_item', 'expired', 'customer_return'];
  return {
    id: `ret-${index + 1}`,
    returnNumber: `RET-2026-${String(index + 1).padStart(4, '0')}`,
    type: index % 4 === 0 ? 'purchase' : 'sales',
    productId: product.id,
    productName: product.name,
    quantity: 1 + (index % 4),
    reason: reasons[index % reasons.length],
    status: statuses[index % statuses.length],
    returnToStock: index % 3 !== 0,
    createdAt: ago(index % 14, index % 4),
  };
});

export const seedInventoryMovements: InventoryMovement[] = seedSalesTransactions.slice(0, 40).flatMap((sale, index) =>
  sale.items.slice(0, 1).map((item) => ({
    id: `mv-${index + 1}-${item.productId}`,
    productId: item.productId,
    productName: item.name,
    sku: item.sku,
    warehouseId: sale.warehouseId,
    type: 'sale',
    quantity: -item.quantity,
    previousStock: 100 + index,
    newStock: 100 + index - item.quantity,
    reference: sale.receiptNumber,
    createdAt: sale.createdAt,
  })),
);

const auditActions = [
  ['LOGIN', 'Auth'],
  ['CREATE_SALE', 'POS'],
  ['CREATE_ORDER', 'Sales Orders'],
  ['MARK_INVOICE_PAID', 'Invoices'],
  ['CREATE_PO', 'Purchases'],
  ['RECEIVE_PO', 'Purchases'],
  ['ADJUST_STOCK', 'Inventory'],
  ['CREATE_RETURN', 'Returns'],
  ['ADD_CUSTOMER', 'Customers'],
  ['UPDATE_SETTINGS', 'Settings'],
] as const;

export const seedAuditLogs: AuditLog[] = Array.from({ length: 100 }, (_, index) => {
  const [action, module] = auditActions[index % auditActions.length];
  const user = seedUsers[index % seedUsers.length];
  return {
    id: `audit-${index + 1}`,
    date: ago(index % 30, index % 10),
    user: user.name,
    action,
    module,
    oldValue: index % 2 === 0 ? 'Previous state captured' : '',
    newValue: index % 2 === 0 ? 'Updated state saved' : 'New record created',
  };
});

export function createSeedDatabase(): Database {
  return {
    warehouses,
    users: seedUsers,
    categories,
    products: seedProducts,
    customers: seedCustomers,
    suppliers: seedSuppliers,
    salesTransactions: seedSalesTransactions,
    salesOrders: seedSalesOrders,
    invoices: seedInvoices,
    purchaseOrders: seedPurchaseOrders,
    payments: seedPayments,
    returns: seedReturns,
    inventoryMovements: seedInventoryMovements,
    auditLogs: seedAuditLogs,
    settings: {
      companyName: 'Meridian Trade Hub',
      taxRate: 12,
      defaultWarehouseId: 'wh-1',
      paymentTermsDays: 30,
      currencySymbol: '₱',
      inventoryRules: {
        allowNegativeStock: false,
        autoReserveOnOrder: true,
      },
    },
    sequences: {
      order: 31,
      invoice: 25,
      po: 31,
      receipt: 101,
      payment: 21,
      return: 16,
      audit: 101,
      customer: 31,
      supplier: 21,
      product: 51,
    },
  };
}

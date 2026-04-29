export type UserRole = 'admin' | 'sales_staff' | 'purchasing_staff' | 'manager' | 'viewer';

export interface Warehouse {
  id: string;
  name: string;
  type: 'store' | 'warehouse';
  address: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  locationId: string;
  status: 'active' | 'inactive';
  phone: string;
  createdAt: string;
  lastLogin?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'inactive';
}

export interface Product {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  categoryId: string;
  cost: number;
  price: number;
  stock: number;
  reserved: number;
  reorderLevel: number;
  warehouseId: string;
  status: 'active' | 'inactive';
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  contact: string;
  email: string;
  totalPurchases: number;
  outstandingReceivables: number;
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  email: string;
  totalOrders: number;
  outstandingPayables: number;
  createdAt: string;
}

export interface LineItem {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  taxRate: number;
  subtotal: number;
}

export type PaymentMethod = 'cash' | 'card' | 'e_wallet' | 'bank_transfer' | 'split';
export type PaymentType = 'sale' | 'purchase';

export interface PaymentSplit {
  method: Exclude<PaymentMethod, 'split'>;
  amount: number;
  reference?: string;
}

export interface PaymentRecord {
  id: string;
  paymentNumber: string;
  reference: string;
  type: PaymentType;
  relatedId: string;
  amount: number;
  method: PaymentMethod;
  splits?: PaymentSplit[];
  status: 'completed' | 'voided';
  date: string;
}

export interface SalesTransaction {
  id: string;
  receiptNumber: string;
  customerId?: string;
  customerName: string;
  userId: string;
  userName: string;
  warehouseId: string;
  items: LineItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  amountPaid: number;
  change: number;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  paymentSplits?: PaymentSplit[];
  createdAt: string;
}

export interface SalesOrder {
  id: string;
  orderNumber: string;
  customerId?: string;
  customerName: string;
  createdAt: string;
  status: 'draft' | 'confirmed' | 'paid' | 'cancelled';
  paymentStatus: 'unpaid' | 'partial' | 'paid';
  items: LineItem[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  notes?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  salesOrderId?: string;
  customerId?: string;
  customerName: string;
  amount: number;
  dueDate: string;
  status: 'pending' | 'partial' | 'paid' | 'overdue';
  createdAt: string;
}

export interface PurchaseOrderItem {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  receivedQuantity: number;
  unitCost: number;
  subtotal: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName: string;
  orderDate: string;
  expectedDate: string;
  status: 'draft' | 'approved' | 'partially_received' | 'received' | 'cancelled';
  items: PurchaseOrderItem[];
  total: number;
  notes?: string;
}

export type InventoryMovementType = 'sale' | 'purchase' | 'return' | 'adjustment' | 'transfer';

export interface InventoryMovement {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  warehouseId: string;
  type: InventoryMovementType;
  quantity: number;
  previousStock: number;
  newStock: number;
  reference: string;
  createdAt: string;
}

export interface ReturnRecord {
  id: string;
  returnNumber: string;
  type: 'sales' | 'purchase';
  productId: string;
  productName: string;
  quantity: number;
  reason: 'damaged' | 'wrong_item' | 'expired' | 'customer_return';
  status: 'pending' | 'approved' | 'rejected' | 'restocked';
  returnToStock: boolean;
  createdAt: string;
}

export interface AppSettings {
  companyName: string;
  taxRate: number;
  defaultWarehouseId: string;
  paymentTermsDays: number;
  currencySymbol: string;
  inventoryRules: {
    allowNegativeStock: boolean;
    autoReserveOnOrder: boolean;
  };
}

export interface AuditLog {
  id: string;
  date: string;
  user: string;
  action: string;
  module: string;
  oldValue: string;
  newValue: string;
}

export interface DatabaseSequences {
  order: number;
  invoice: number;
  po: number;
  receipt: number;
  payment: number;
  return: number;
  audit: number;
  customer: number;
  supplier: number;
  product: number;
}

export interface Database {
  warehouses: Warehouse[];
  users: User[];
  categories: Category[];
  products: Product[];
  customers: Customer[];
  suppliers: Supplier[];
  salesTransactions: SalesTransaction[];
  salesOrders: SalesOrder[];
  invoices: Invoice[];
  purchaseOrders: PurchaseOrder[];
  payments: PaymentRecord[];
  returns: ReturnRecord[];
  inventoryMovements: InventoryMovement[];
  auditLogs: AuditLog[];
  settings: AppSettings;
  sequences: DatabaseSequences;
}

export interface HeldOrder {
  id: string;
  customerId?: string;
  customerName: string;
  items: LineItem[];
  discount: number;
  createdAt: string;
}

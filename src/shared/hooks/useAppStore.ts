import { create } from 'zustand';
import toast from 'react-hot-toast';
import { getDatabase, getSessionUser, initializeDatabase, saveDatabase } from '../utils/storage';
import type {
  Database,
  HeldOrder,
  InventoryMovement,
  LineItem,
  PaymentMethod,
  PaymentSplit,
  Product,
  ReturnRecord,
  SalesOrder,
  User,
} from '../types';

interface CheckoutPayload {
  amountPaid: number;
  paymentMethod: PaymentMethod;
  reference?: string;
  splits?: PaymentSplit[];
}

interface SalesOrderPayload {
  customerId?: string;
  customerName: string;
  items: LineItem[];
  notes?: string;
}

interface PurchaseOrderPayload {
  supplierId: string;
  supplierName: string;
  expectedDate: string;
  items: Array<{ productId: string; quantity: number; unitCost: number }>;
  notes?: string;
}

interface AppStore {
  db: Database;
  activeWarehouseId: string;
  cart: LineItem[];
  cartCustomerId?: string;
  heldOrders: HeldOrder[];
  hydrate: () => void;
  resetDemo: () => void;
  setActiveWarehouse: (warehouseId: string) => void;
  setCartCustomer: (customerId?: string) => void;
  addToCart: (product: Product) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  updateCartDiscount: (productId: string, discount: number) => void;
  clearCart: () => void;
  holdOrder: () => void;
  resumeOrder: (heldOrderId: string) => void;
  checkoutCart: (payload: CheckoutPayload) => void;
  createSalesOrder: (payload: SalesOrderPayload) => void;
  updateSalesOrderStatus: (orderId: string, status: SalesOrder['status']) => void;
  createInvoiceFromOrder: (orderId: string) => void;
  markInvoicePaid: (invoiceId: string, method: PaymentMethod, reference?: string) => void;
  createPurchaseOrder: (payload: PurchaseOrderPayload) => void;
  approvePurchaseOrder: (poId: string) => void;
  receivePurchaseOrder: (poId: string, items: Record<string, number>) => void;
  createReturn: (payload: Omit<ReturnRecord, 'id' | 'returnNumber' | 'createdAt' | 'status'>) => void;
  approveReturn: (returnId: string) => void;
  rejectReturn: (returnId: string) => void;
  restockReturn: (returnId: string) => void;
  adjustInventory: (productId: string, quantity: number) => void;
  saveProduct: (product: Product) => void;
  saveCustomer: (customer: { id?: string; name: string; contact: string; email: string }) => void;
  saveSupplier: (supplier: { id?: string; name: string; contact: string; email: string }) => void;
  saveUser: (user: User) => void;
  voidPayment: (paymentId: string) => void;
  updateSettings: (values: Database['settings']) => void;
}

function cloneDb(db: Database): Database {
  return JSON.parse(JSON.stringify(db)) as Database;
}

function formatSequence(prefix: string, value: number) {
  return `${prefix}-2026-${String(value).padStart(4, '0')}`;
}

function actorName() {
  return getSessionUser()?.name ?? 'System Admin';
}

function createAudit(db: Database, action: string, module: string, oldValue: string, newValue: string) {
  db.auditLogs.unshift({
    id: `audit-${db.sequences.audit}`,
    date: new Date().toISOString(),
    user: actorName(),
    action,
    module,
    oldValue,
    newValue,
  });
  db.sequences.audit += 1;
}

function persist(db: Database) {
  saveDatabase(db);
  return db;
}

function itemSubtotal(quantity: number, unitPrice: number, discount: number) {
  return quantity * unitPrice - discount;
}

function updateProductStock(db: Database, productId: string, delta: number, type: InventoryMovement['type'], reference: string) {
  const product = db.products.find((candidate) => candidate.id === productId);
  if (!product) return;
  const previousStock = product.stock;
  product.stock += delta;
  product.updatedAt = new Date().toISOString();
  db.inventoryMovements.unshift({
    id: `mv-${db.inventoryMovements.length + 1}-${productId}`,
    productId,
    productName: product.name,
    sku: product.sku,
    warehouseId: product.warehouseId,
    type,
    quantity: delta,
    previousStock,
    newStock: product.stock,
    reference,
    createdAt: new Date().toISOString(),
  });
}

function getCartCustomerName(db: Database, customerId?: string) {
  if (!customerId) return 'Walk-in Customer';
  return db.customers.find((customer) => customer.id === customerId)?.name ?? 'Walk-in Customer';
}

export const useAppStore = create<AppStore>((set, get) => ({
  db: initializeDatabase(),
  activeWarehouseId: getDatabase().settings.defaultWarehouseId,
  cart: [],
  cartCustomerId: undefined,
  heldOrders: [],

  hydrate: () => {
    set({ db: getDatabase() });
  },

  resetDemo: () => {
    const db = initializeDatabase(true);
    set({ db, cart: [], cartCustomerId: undefined, heldOrders: [] });
    toast.success('Demo data reset');
  },

  setActiveWarehouse: (warehouseId) => set({ activeWarehouseId: warehouseId }),

  setCartCustomer: (customerId) => set({ cartCustomerId: customerId }),

  addToCart: (product) => set((state) => {
    const cart = [...state.cart];
    const existing = cart.find((item) => item.productId === product.id);
    if (existing) {
      existing.quantity += 1;
      existing.subtotal = itemSubtotal(existing.quantity, existing.unitPrice, existing.discount);
    } else {
      cart.push({
        productId: product.id,
        sku: product.sku,
        name: product.name,
        quantity: 1,
        unitPrice: product.price,
        discount: 0,
        taxRate: 0.12,
        subtotal: product.price,
      });
    }
    return { cart };
  }),

  updateCartQuantity: (productId, quantity) => set((state) => ({
    cart: state.cart
      .map((item) => item.productId === productId
        ? { ...item, quantity, subtotal: itemSubtotal(quantity, item.unitPrice, item.discount) }
        : item)
      .filter((item) => item.quantity > 0),
  })),

  updateCartDiscount: (productId, discount) => set((state) => ({
    cart: state.cart.map((item) => item.productId === productId
      ? { ...item, discount, subtotal: itemSubtotal(item.quantity, item.unitPrice, discount) }
      : item),
  })),

  clearCart: () => set({ cart: [], cartCustomerId: undefined }),

  holdOrder: () => set((state) => {
    if (state.cart.length === 0) return state;
    const heldOrders = [{
      id: `held-${Date.now()}`,
      customerId: state.cartCustomerId,
      customerName: getCartCustomerName(state.db, state.cartCustomerId),
      items: state.cart,
      discount: state.cart.reduce((sum, item) => sum + item.discount, 0),
      createdAt: new Date().toISOString(),
    }, ...state.heldOrders];
    toast.success('Order placed on hold');
    return { heldOrders, cart: [], cartCustomerId: undefined };
  }),

  resumeOrder: (heldOrderId) => set((state) => {
    const held = state.heldOrders.find((item) => item.id === heldOrderId);
    if (!held) return state;
    toast.success('Held order resumed');
    return {
      cart: held.items,
      cartCustomerId: held.customerId,
      heldOrders: state.heldOrders.filter((item) => item.id !== heldOrderId),
    };
  }),

  checkoutCart: ({ amountPaid, paymentMethod, reference, splits }) => {
    const state = get();
    if (state.cart.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    const db = cloneDb(state.db);
    const subtotal = state.cart.reduce((sum, item) => sum + item.subtotal, 0);
    const discount = state.cart.reduce((sum, item) => sum + item.discount, 0);
    const tax = subtotal * 0.12;
    const total = subtotal + tax;
    const customerName = getCartCustomerName(db, state.cartCustomerId);

    if (amountPaid < total) {
      toast.error('Amount paid is below total');
      return;
    }

    const receiptNumber = formatSequence('RCT', db.sequences.receipt);
    const saleId = `sale-${Date.now()}`;
    db.sequences.receipt += 1;

    state.cart.forEach((item) => updateProductStock(db, item.productId, -item.quantity, 'sale', receiptNumber));
    db.salesTransactions.unshift({
      id: saleId,
      receiptNumber,
      customerId: state.cartCustomerId,
      customerName,
      userId: getSessionUser()?.id ?? 'user-1',
      userName: actorName(),
      warehouseId: state.activeWarehouseId,
      items: state.cart,
      subtotal,
      tax,
      discount,
      total,
      amountPaid,
      change: amountPaid - total,
      paymentMethod,
      paymentReference: reference,
      paymentSplits: splits,
      createdAt: new Date().toISOString(),
    });

    db.payments.unshift({
      id: `pay-${Date.now()}`,
      paymentNumber: formatSequence('PAY', db.sequences.payment),
      reference: reference ?? receiptNumber,
      type: 'sale',
      relatedId: saleId,
      amount: total,
      method: paymentMethod,
      splits,
      status: 'completed',
      date: new Date().toISOString(),
    });
    db.sequences.payment += 1;

    const customer = db.customers.find((item) => item.id === state.cartCustomerId);
    if (customer) {
      customer.totalPurchases += total;
    }

    createAudit(db, 'CREATE_SALE', 'POS', '', `${receiptNumber} for ${customerName}`);
    persist(db);
    set({ db, cart: [], cartCustomerId: undefined });
    toast.success(`Sale completed: ${receiptNumber}`);
  },

  createSalesOrder: ({ customerId, customerName, items, notes }) => {
    const db = cloneDb(get().db);
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const discount = items.reduce((sum, item) => sum + item.discount, 0);
    const tax = subtotal * 0.12;
    const total = subtotal + tax;
    const orderNumber = formatSequence('SO', db.sequences.order);
    db.sequences.order += 1;
    db.salesOrders.unshift({
      id: `so-${Date.now()}`,
      orderNumber,
      customerId,
      customerName,
      createdAt: new Date().toISOString(),
      status: 'draft',
      paymentStatus: 'unpaid',
      items,
      subtotal,
      tax,
      discount,
      total,
      notes,
    });
    createAudit(db, 'CREATE_ORDER', 'Sales Orders', '', orderNumber);
    persist(db);
    set({ db });
    toast.success(`Sales order created: ${orderNumber}`);
  },

  updateSalesOrderStatus: (orderId, status) => {
    const db = cloneDb(get().db);
    const order = db.salesOrders.find((item) => item.id === orderId);
    if (!order) return;
    const previous = order.status;
    order.status = status;
    order.paymentStatus = status === 'paid' ? 'paid' : order.paymentStatus;
    createAudit(db, 'UPDATE_ORDER', 'Sales Orders', previous, status);
    persist(db);
    set({ db });
    toast.success(`Order marked ${status}`);
  },

  createInvoiceFromOrder: (orderId) => {
    const db = cloneDb(get().db);
    const order = db.salesOrders.find((item) => item.id === orderId);
    if (!order) return;
    const invoiceNumber = formatSequence('INV', db.sequences.invoice);
    db.sequences.invoice += 1;
    db.invoices.unshift({
      id: `inv-${Date.now()}`,
      invoiceNumber,
      salesOrderId: orderId,
      customerId: order.customerId,
      customerName: order.customerName,
      amount: order.total,
      dueDate: new Date(Date.now() + db.settings.paymentTermsDays * 86400000).toISOString(),
      status: 'pending',
      createdAt: new Date().toISOString(),
    });
    createAudit(db, 'CREATE_INVOICE', 'Invoices', '', invoiceNumber);
    persist(db);
    set({ db });
    toast.success(`Invoice created: ${invoiceNumber}`);
  },

  markInvoicePaid: (invoiceId, method, reference) => {
    const db = cloneDb(get().db);
    const invoice = db.invoices.find((item) => item.id === invoiceId);
    if (!invoice) return;
    invoice.status = 'paid';
    db.payments.unshift({
      id: `pay-${Date.now()}`,
      paymentNumber: formatSequence('PAY', db.sequences.payment),
      reference: reference ?? invoice.invoiceNumber,
      type: 'sale',
      relatedId: invoice.id,
      amount: invoice.amount,
      method,
      status: 'completed',
      date: new Date().toISOString(),
    });
    db.sequences.payment += 1;
    createAudit(db, 'MARK_INVOICE_PAID', 'Invoices', 'pending', 'paid');
    persist(db);
    set({ db });
    toast.success('Invoice paid');
  },

  createPurchaseOrder: ({ supplierId, supplierName, expectedDate, items, notes }) => {
    const db = cloneDb(get().db);
    const purchaseItems = items.map((item) => {
      const product = db.products.find((candidate) => candidate.id === item.productId);
      return {
        productId: item.productId,
        sku: product?.sku ?? '',
        name: product?.name ?? '',
        quantity: item.quantity,
        receivedQuantity: 0,
        unitCost: item.unitCost,
        subtotal: item.quantity * item.unitCost,
      };
    });
    const poNumber = formatSequence('PO', db.sequences.po);
    db.sequences.po += 1;
    db.purchaseOrders.unshift({
      id: `po-${Date.now()}`,
      poNumber,
      supplierId,
      supplierName,
      orderDate: new Date().toISOString(),
      expectedDate,
      status: 'draft',
      items: purchaseItems,
      total: purchaseItems.reduce((sum, item) => sum + item.subtotal, 0),
      notes,
    });
    createAudit(db, 'CREATE_PO', 'Purchases', '', poNumber);
    persist(db);
    set({ db });
    toast.success(`Purchase order created: ${poNumber}`);
  },

  approvePurchaseOrder: (poId) => {
    const db = cloneDb(get().db);
    const order = db.purchaseOrders.find((item) => item.id === poId);
    if (!order) return;
    order.status = 'approved';
    createAudit(db, 'APPROVE_PO', 'Purchases', 'draft', 'approved');
    persist(db);
    set({ db });
    toast.success('Purchase order approved');
  },

  receivePurchaseOrder: (poId, items) => {
    const db = cloneDb(get().db);
    const order = db.purchaseOrders.find((item) => item.id === poId);
    if (!order) return;

    order.items.forEach((line) => {
      const received = items[line.productId] ?? 0;
      if (received <= 0) return;
      line.receivedQuantity += received;
      updateProductStock(db, line.productId, received, 'purchase', order.poNumber);
    });

    const allReceived = order.items.every((line) => line.receivedQuantity >= line.quantity);
    const anyReceived = order.items.some((line) => line.receivedQuantity > 0);
    order.status = allReceived ? 'received' : anyReceived ? 'partially_received' : order.status;
    createAudit(db, 'RECEIVE_PO', 'Purchases', '', `${order.poNumber} ${order.status}`);
    persist(db);
    set({ db });
    toast.success('Receiving posted to inventory');
  },

  createReturn: (payload) => {
    const db = cloneDb(get().db);
    const returnNumber = formatSequence('RET', db.sequences.return);
    db.sequences.return += 1;
    db.returns.unshift({
      id: `ret-${Date.now()}`,
      returnNumber,
      createdAt: new Date().toISOString(),
      status: 'pending',
      ...payload,
    });
    createAudit(db, 'CREATE_RETURN', 'Returns', '', returnNumber);
    persist(db);
    set({ db });
    toast.success(`Return created: ${returnNumber}`);
  },

  approveReturn: (returnId) => {
    const db = cloneDb(get().db);
    const item = db.returns.find((candidate) => candidate.id === returnId);
    if (!item) return;
    item.status = 'approved';
    createAudit(db, 'APPROVE_RETURN', 'Returns', 'pending', 'approved');
    persist(db);
    set({ db });
    toast.success('Return approved');
  },

  rejectReturn: (returnId) => {
    const db = cloneDb(get().db);
    const item = db.returns.find((candidate) => candidate.id === returnId);
    if (!item) return;
    item.status = 'rejected';
    createAudit(db, 'REJECT_RETURN', 'Returns', 'pending', 'rejected');
    persist(db);
    set({ db });
    toast.success('Return rejected');
  },

  restockReturn: (returnId) => {
    const db = cloneDb(get().db);
    const item = db.returns.find((candidate) => candidate.id === returnId);
    if (!item || !item.returnToStock) return;
    const delta = item.type === 'sales' ? item.quantity : -item.quantity;
    updateProductStock(db, item.productId, delta, 'return', item.returnNumber);
    item.status = 'restocked';
    createAudit(db, 'RESTOCK_RETURN', 'Returns', 'approved', 'restocked');
    persist(db);
    set({ db });
    toast.success('Inventory updated from return');
  },

  adjustInventory: (productId, quantity) => {
    const db = cloneDb(get().db);
    const product = db.products.find((candidate) => candidate.id === productId);
    if (!product) return;
    updateProductStock(db, productId, quantity, 'adjustment', `ADJ-${Date.now()}`);
    createAudit(db, 'ADJUST_STOCK', 'Inventory', String(product.stock - quantity), String(product.stock));
    persist(db);
    set({ db });
    toast.success('Inventory adjusted');
  },

  saveProduct: (product) => {
    const db = cloneDb(get().db);
    const existing = db.products.find((item) => item.id === product.id);
    if (existing) {
      Object.assign(existing, product, { updatedAt: new Date().toISOString() });
      createAudit(db, 'UPDATE_PRODUCT', 'Products', existing.name, product.name);
    } else {
      const id = `prod-${db.sequences.product}`;
      db.sequences.product += 1;
      db.products.unshift({ ...product, id, updatedAt: new Date().toISOString() });
      createAudit(db, 'ADD_PRODUCT', 'Products', '', product.name);
    }
    persist(db);
    set({ db });
    toast.success('Product saved');
  },

  saveCustomer: (customer) => {
    const db = cloneDb(get().db);
    if (customer.id) {
      const existing = db.customers.find((item) => item.id === customer.id);
      if (existing) Object.assign(existing, customer);
      createAudit(db, 'UPDATE_CUSTOMER', 'Customers', customer.id, customer.name);
    } else {
      db.customers.unshift({
        id: `cust-${db.sequences.customer}`,
        name: customer.name,
        contact: customer.contact,
        email: customer.email,
        totalPurchases: 0,
        outstandingReceivables: 0,
        createdAt: new Date().toISOString(),
      });
      db.sequences.customer += 1;
      createAudit(db, 'ADD_CUSTOMER', 'Customers', '', customer.name);
    }
    persist(db);
    set({ db });
    toast.success('Customer saved');
  },

  saveSupplier: (supplier) => {
    const db = cloneDb(get().db);
    if (supplier.id) {
      const existing = db.suppliers.find((item) => item.id === supplier.id);
      if (existing) Object.assign(existing, supplier);
      createAudit(db, 'UPDATE_SUPPLIER', 'Suppliers', supplier.id, supplier.name);
    } else {
      db.suppliers.unshift({
        id: `sup-${db.sequences.supplier}`,
        name: supplier.name,
        contact: supplier.contact,
        email: supplier.email,
        totalOrders: 0,
        outstandingPayables: 0,
        createdAt: new Date().toISOString(),
      });
      db.sequences.supplier += 1;
      createAudit(db, 'ADD_SUPPLIER', 'Suppliers', '', supplier.name);
    }
    persist(db);
    set({ db });
    toast.success('Supplier saved');
  },

  saveUser: (user) => {
    const db = cloneDb(get().db);
    const existing = db.users.find((item) => item.id === user.id);
    if (existing) {
      Object.assign(existing, user);
      createAudit(db, 'UPDATE_USER', 'Users', existing.name, user.name);
    } else {
      db.users.unshift(user);
      createAudit(db, 'ADD_USER', 'Users', '', user.name);
    }
    persist(db);
    set({ db });
    toast.success('User saved');
  },

  voidPayment: (paymentId) => {
    const db = cloneDb(get().db);
    const payment = db.payments.find((item) => item.id === paymentId);
    if (!payment) return;
    payment.status = 'voided';
    createAudit(db, 'VOID_PAYMENT', 'Payments', 'completed', 'voided');
    persist(db);
    set({ db });
    toast.success('Payment voided');
  },

  updateSettings: (values) => {
    const db = cloneDb(get().db);
    db.settings = values;
    createAudit(db, 'UPDATE_SETTINGS', 'Settings', '', values.companyName);
    persist(db);
    set({ db });
    toast.success('Settings updated');
  },
}));

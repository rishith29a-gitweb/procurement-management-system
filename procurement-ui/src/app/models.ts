export interface DashboardSummary {
  openRequisitions: number;
  pendingQuotations: number;
  openPurchaseOrders: number;
  totalSuppliers: number;
  totalProducts: number;
  outstandingOrderValue: number;
}

export interface Supplier {
  supplierId?: number;
  supplierCode: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  status: string;
}

export interface Product {
  productId?: number;
  sku: string;
  productName: string;
  description: string;
  unit: string;
  standardPrice: number;
  active: boolean;
}

export interface PurchaseRequisition {
  requisitionId?: number;
  requestNumber: string;
  requestDate: string;
  department: string;
  requestedBy: string;
  requiredDate: string;
  productName: string;
  quantity: number;
  estimatedPrice: number;
  status: string;
  remarks?: string;
}

export interface Quotation {
  quotationId?: number;
  quotationNumber: string;
  supplier?: Supplier;
  requisition?: PurchaseRequisition;
  supplierId?: number;
  requisitionId?: number;
  quotationDate: string;
  validityDate: string;
  quotedAmount: number;
  deliveryDays: number;
  status: string;
}

export interface PurchaseOrder {
  purchaseOrderId?: number;
  poNumber: string;
  supplier?: Supplier;
  requisition?: PurchaseRequisition;
  supplierId?: number;
  requisitionId?: number;
  orderDate: string;
  expectedDeliveryDate: string;
  totalAmount: number;
  status: string;
}


export interface CompanyInfo {
  name: string;
  address: string;
  rc: string;
  nif: string;
  ai: string;
  nis: string;
  rib: string;
  phone: string;
  email: string;
}

export interface Product {
  id: string;
  designation: string;
  quantity: number;
  unitPriceTTC: number;
  category: string;
}

export interface Client {
  id: string;
  name: string;
  address: string;
  rc: string;
  nis: string;
  nif: string;
}

export interface InvoiceItem {
  productId: string;
  designation: string;
  quantity: number;
  unitPriceTTC: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  clientId: string;
  items: InvoiceItem[];
  totalTTC: number;
  paymentMode: 'CASH' | 'CHEQUE' | 'TRANSFER';
}

export type View = 'dashboard' | 'inventory' | 'clients' | 'invoices' | 'new-invoice' | 'monthly-report' | 'settings';

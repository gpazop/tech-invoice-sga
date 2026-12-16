export type TaxIdLabel = 'RUC' | 'EIN' | 'VAT' | 'Tax ID' | 'RFC' | 'NIT';

export interface Party {
  legalName: string;
  tradeName?: string;
  taxIdLabel: TaxIdLabel;
  taxId: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postalCode: string;
  country: string;
  email: string;
  /** URL o data-URI opcional del logo (Zona B). Vacío = se muestra el nombre comercial. */
  logoUrl?: string;
}

export type LineItemUnit = 'hrs' | 'units' | 'months' | 'milestone';

export interface LineItem {
  id: string;
  description: string;
  subDescription?: string; // Ej: "Period: Dec 1 - Dec 15, 2026"
  quantity: number;
  unit: LineItemUnit;
  unitPrice: number;
}

export type PaymentMethod = 'ACH' | 'SWIFT' | 'LOCAL_PE' | 'PAYMENT_LINK';

export interface PaymentDetails {
  method: PaymentMethod;
  beneficiaryName: string;
  bankName?: string;
  accountNumber?: string;
  routingOrSwift?: string;
  cci?: string; // Solo si aplica a Perú
  paymentUrl?: string;
  /** Número de Yape (solo LOCAL_PE). Vacío = no se muestra. */
  yapeNumber?: string;
  /** Imagen del QR oficial de Yape (data-URL o URL). Solo se muestra con yapeNumber o URL propio. */
  yapeQrUrl?: string;
}

export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'VOID';
/** Idioma de la plantilla del PDF: 'es' por defecto (público peruano), 'en' para el extranjero. */
export type InvoiceLanguage = 'es' | 'en';
export type Currency = 'USD' | 'EUR' | 'PEN';
export type PageSize = 'A4' | 'Letter';

export interface InvoiceDocument {
  schemaVersion: 1;
  invoiceNumber: string; // Ej: "INV-2026-001"
  poNumber?: string; // Purchase Order del cliente
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  currency: Currency;
  status: InvoiceStatus;
  language?: InvoiceLanguage;
  issuer: Party;
  client: Party;
  items: LineItem[];
  discountPercent: number;
  taxRate: number; // 0 para exportación, 18 para IGV local
  taxLabel: string; // Ej: "Tax (Export 0%)" o "IGV (18%)"
  paymentDetails: PaymentDetails;
  notes?: string;
  legalTerms?: string;
}

/** Respaldos portables .json (export/import). Ver docs/ARCHITECTURE.md §5. */
export interface BackupDocument {
  schemaVersion: 1;
  exportedAt: string; // ISO 8601
  issuer: Party;
  clients: Party[];
  invoices: InvoiceDocument[];
  lastNumberByYear: Record<string, number>;
}

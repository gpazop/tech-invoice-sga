import type { InvoiceLanguage, InvoiceStatus, LineItemUnit } from '../types/invoice';

export interface TemplateStrings {
  title: string;
  subtitle: string;
  invoiceNumber: string;
  poNumber: string;
  issueDate: string;
  dueDate: string;
  status: string;
  from: string;
  billTo: string;
  payOnline: string;
  duePreposition: string; // EN: "due Dec 30, 2026" · ES: "vence el 30 dic 2026"
  description: string;
  quantity: string;
  unitPrice: string;
  amount: string;
  subtotal: string;
  discount: string;
  amountDue: string;
  paymentInstructions: string;
  beneficiary: string;
  bank: string;
  account: string;
  accountIban: string;
  routing: string;
  swift: string;
  notes: string;
  terms: string;
  yape: string;
  yapeNumberLabel: string;
  yapeScan: string;
  yapeExclusive: string;
  voidStamp: string;
  statusLabels: Record<InvoiceStatus, string>;
  unitLabels: Record<LineItemUnit, string>;
  footer: (issuerName: string, invoiceNumber: string) => string;
}

const ES: TemplateStrings = {
  title: 'FACTURA COMERCIAL',
  subtitle: 'Para procesamiento de pagos',
  invoiceNumber: 'N.º de factura',
  poNumber: 'Orden de compra',
  issueDate: 'Fecha de emisión',
  dueDate: 'Fecha de vencimiento',
  status: 'Estado',
  from: 'Emisor',
  billTo: 'Cliente',
  payOnline: 'Pagar en línea',
  duePreposition: 'vence el',
  description: 'Descripción',
  quantity: 'Cant.',
  unitPrice: 'Precio unitario',
  amount: 'Importe',
  subtotal: 'Subtotal',
  discount: 'Descuento',
  amountDue: 'Total a pagar',
  paymentInstructions: 'Instrucciones de pago',
  beneficiary: 'Beneficiario',
  bank: 'Banco',
  account: 'Cuenta',
  accountIban: 'Cuenta / IBAN',
  routing: 'Routing (ABA)',
  swift: 'SWIFT / BIC',
  notes: 'Notas',
  terms: 'Términos',
  yape: 'Yape',
  yapeNumberLabel: 'Yape',
  yapeScan: 'Escanea el QR para pagar por Yape',
  yapeExclusive: 'Uso exclusivo para pagos por Yape',
  voidStamp: 'ANULADA',
  statusLabels: { DRAFT: 'BORRADOR', SENT: 'ENVIADA', PAID: 'PAGADA', VOID: 'ANULADA' },
  unitLabels: { hrs: 'horas', units: 'unid.', months: 'meses', milestone: 'hito' },
  footer: (issuerName, invoiceNumber) =>
    `Este documento es una factura comercial para procesamiento de pagos. · ${issuerName} · ${invoiceNumber}`,
};

const EN: TemplateStrings = {
  title: 'COMMERCIAL INVOICE',
  subtitle: 'For payment processing',
  invoiceNumber: 'Invoice #',
  poNumber: 'PO #',
  issueDate: 'Issue date',
  dueDate: 'Due date',
  status: 'Status',
  from: 'From',
  billTo: 'Bill To',
  payOnline: 'Pay online',
  duePreposition: 'due',
  description: 'Description',
  quantity: 'Qty',
  unitPrice: 'Unit price',
  amount: 'Amount',
  subtotal: 'Subtotal',
  discount: 'Discount',
  amountDue: 'Amount Due',
  paymentInstructions: 'Payment instructions',
  beneficiary: 'Beneficiary',
  bank: 'Bank',
  account: 'Account',
  accountIban: 'Account / IBAN',
  routing: 'Routing (ABA)',
  swift: 'SWIFT / BIC',
  notes: 'Notes',
  terms: 'Terms',
  yape: 'Yape',
  yapeNumberLabel: 'Yape',
  yapeScan: 'Scan the QR to pay with Yape',
  yapeExclusive: 'Exclusively for Yape payments',
  voidStamp: 'VOID',
  statusLabels: { DRAFT: 'DRAFT', SENT: 'SENT', PAID: 'PAID', VOID: 'VOID' },
  unitLabels: { hrs: 'hrs', units: 'units', months: 'months', milestone: 'milestone' },
  footer: (issuerName, invoiceNumber) =>
    `This document is a commercial invoice for payment processing. · ${issuerName} · ${invoiceNumber}`,
};

export function templateStrings(language: InvoiceLanguage | undefined): TemplateStrings {
  return language === 'en' ? EN : ES;
}

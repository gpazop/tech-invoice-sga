import { z } from 'zod';
import type { BackupDocument, InvoiceDocument } from '../types/invoice';

const taxIdLabelSchema = z.enum(['RUC', 'EIN', 'VAT', 'Tax ID', 'RFC', 'NIT']);

export const partySchema = z.object({
  legalName: z.string().min(1),
  tradeName: z.string().optional(),
  taxIdLabel: taxIdLabelSchema,
  taxId: z.string(),
  addressLine1: z.string(),
  addressLine2: z.string().optional(),
  city: z.string(),
  postalCode: z.string(),
  country: z.string(),
  email: z.string(),
  logoUrl: z.string().optional(),
});

export const lineItemSchema = z.object({
  id: z.string().min(1),
  description: z.string(),
  subDescription: z.string().optional(),
  quantity: z.number().nonnegative(),
  unit: z.enum(['hrs', 'units', 'months', 'milestone']),
  unitPrice: z.number().nonnegative(),
});

export const paymentDetailsSchema = z.object({
  method: z.enum(['ACH', 'SWIFT', 'LOCAL_PE', 'PAYMENT_LINK']),
  beneficiaryName: z.string().min(1),
  bankName: z.string().optional(),
  accountNumber: z.string().optional(),
  routingOrSwift: z.string().optional(),
  cci: z.string().optional(),
  paymentUrl: z.string().optional(),
  yapeNumber: z.string().optional(),
  yapeQrUrl: z.string().optional(),
});

export const invoiceSchema = z.object({
  schemaVersion: z.literal(1),
  invoiceNumber: z.string().min(1),
  poNumber: z.string().optional(),
  issueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha debe ser YYYY-MM-DD'),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha debe ser YYYY-MM-DD'),
  currency: z.enum(['USD', 'EUR', 'PEN']),
  status: z.enum(['DRAFT', 'SENT', 'PAID', 'VOID']),
  language: z.enum(['es', 'en']).optional(),
  issuer: partySchema,
  client: partySchema,
  items: z.array(lineItemSchema),
  discountPercent: z.number().min(0).max(100),
  taxRate: z.number().nonnegative(),
  taxLabel: z.string(),
  paymentDetails: paymentDetailsSchema,
  notes: z.string().optional(),
  legalTerms: z.string().optional(),
});

export const backupSchema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string(),
  issuer: partySchema,
  clients: z.array(partySchema),
  invoices: z.array(invoiceSchema),
  lastNumberByYear: z.record(z.string(), z.number()),
});

export function parseInvoice(data: unknown): InvoiceDocument {
  return invoiceSchema.parse(data) as InvoiceDocument;
}

export function parseBackup(data: unknown): BackupDocument {
  return backupSchema.parse(data) as BackupDocument;
}

import type { InvoiceDocument } from '../types/invoice';

export interface InvoiceTotals {
  subtotal: number;
  discountAmount: number;
  taxableBase: number;
  taxAmount: number;
  total: number;
}

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Orden de cálculo (resuelve el hueco §6.6 del análisis):
 * subtotal → descuento → base imponible → impuesto sobre la base ya descontada → total.
 * Cada paso se redondea a 2 decimales.
 */
export function calculateTotals(invoice: Pick<InvoiceDocument, 'items' | 'discountPercent' | 'taxRate'>): InvoiceTotals {
  const subtotal = round2(
    invoice.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
  );
  const discountPercent = Math.min(100, Math.max(0, invoice.discountPercent || 0));
  const discountAmount = round2((subtotal * discountPercent) / 100);
  const taxableBase = round2(subtotal - discountAmount);
  const taxRate = Math.max(0, invoice.taxRate || 0);
  const taxAmount = round2((taxableBase * taxRate) / 100);
  const total = round2(taxableBase + taxAmount);
  return { subtotal, discountAmount, taxableBase, taxAmount, total };
}

export function lineAmount(quantity: number, unitPrice: number): number {
  return round2(quantity * unitPrice);
}

/** Extrae el correlativo numérico de "INV-YYYY-####". Devuelve null si no calza. */
export function parseCorrelative(invoiceNumber: string): { year: string; seq: number } | null {
  const match = /^INV-(\d{4})-(\d+)$/.exec(invoiceNumber.trim());
  if (!match) return null;
  return { year: match[1], seq: Number.parseInt(match[2], 10) };
}

export function formatInvoiceNumber(year: string, seq: number): string {
  return `INV-${year}-${String(seq).padStart(4, '0')}`;
}

/** Siguiente correlativo para un año: máximo entre el registro guardado y el historial. */
export function nextCorrelative(
  year: string,
  history: Pick<InvoiceDocument, 'invoiceNumber'>[],
  lastNumberByYear: Record<string, number>,
): { invoiceNumber: string; seq: number } {
  let max = lastNumberByYear[year] ?? 0;
  for (const doc of history) {
    const parsed = parseCorrelative(doc.invoiceNumber);
    if (parsed && parsed.year === year) max = Math.max(max, parsed.seq);
  }
  const seq = max + 1;
  return { invoiceNumber: formatInvoiceNumber(year, seq), seq };
}

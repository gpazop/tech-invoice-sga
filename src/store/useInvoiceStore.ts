import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nextCorrelative, parseCorrelative } from '../lib/calculations';
import { createDefaultInvoice } from '../lib/defaults';
import { todayIso } from '../lib/formatters';
import { parseInvoice } from '../schemas/invoice.schema';
import type { InvoiceDocument, PageSize } from '../types/invoice';

type SaveResult = { ok: true } | { ok: false; error: string };

interface InvoiceState {
  active: InvoiceDocument;
  history: InvoiceDocument[];
  lastNumberByYear: Record<string, number>;
  pageSize: PageSize;
  setPageSize: (pageSize: PageSize) => void;
  updateActive: (patch: Partial<InvoiceDocument>) => void;
  newInvoice: () => void;
  saveToHistory: () => SaveResult;
  loadInvoice: (invoiceNumber: string) => void;
  removeFromHistory: (invoiceNumber: string) => void;
  hydrateBackup: (invoices: InvoiceDocument[], lastNumberByYear: Record<string, number>) => void;
}

function initialInvoiceNumber(): string {
  return `INV-${todayIso().slice(0, 4)}-0001`;
}

export const useInvoiceStore = create<InvoiceState>()(
  persist(
    (set, get) => ({
      active: createDefaultInvoice(initialInvoiceNumber()),
      history: [],
      lastNumberByYear: {},
      pageSize: 'A4',
      setPageSize: (pageSize) => set({ pageSize }),
      updateActive: (patch) => set((state) => ({ active: { ...state.active, ...patch } })),
      newInvoice: () => {
        const state = get();
        const year = todayIso().slice(0, 4);
        const { invoiceNumber, seq } = nextCorrelative(year, state.history, state.lastNumberByYear);
        const fresh = createDefaultInvoice(invoiceNumber);
        set({
          active: {
            ...fresh,
            issuer: state.active.issuer,
            paymentDetails: state.active.paymentDetails,
            legalTerms: state.active.legalTerms,
            notes: state.active.notes,
            taxRate: state.active.taxRate,
            taxLabel: state.active.taxLabel,
            currency: state.active.currency,
          },
          lastNumberByYear: { ...state.lastNumberByYear, [year]: seq },
        });
      },
      saveToHistory: () => {
        const state = get();
        let doc: InvoiceDocument;
        try {
          doc = parseInvoice(state.active);
        } catch {
          return { ok: false, error: 'Revisa los campos: hay datos inválidos o vacíos antes de guardar.' };
        }
        if (doc.dueDate < doc.issueDate) {
          return { ok: false, error: 'La fecha de vencimiento no puede ser anterior a la fecha de emisión.' };
        }
        const parsed = parseCorrelative(doc.invoiceNumber);
        set((s) => ({
          history: [...s.history.filter((d) => d.invoiceNumber !== doc.invoiceNumber), doc].sort((a, b) =>
            a.invoiceNumber.localeCompare(b.invoiceNumber),
          ),
          lastNumberByYear: parsed
            ? { ...s.lastNumberByYear, [parsed.year]: Math.max(s.lastNumberByYear[parsed.year] ?? 0, parsed.seq) }
            : s.lastNumberByYear,
          active: doc,
        }));
        return { ok: true };
      },
      loadInvoice: (invoiceNumber) => {
        const doc = get().history.find((d) => d.invoiceNumber === invoiceNumber);
        if (doc) set({ active: doc });
      },
      removeFromHistory: (invoiceNumber) =>
        set((state) => ({ history: state.history.filter((d) => d.invoiceNumber !== invoiceNumber) })),
      hydrateBackup: (invoices, lastNumberByYear) =>
        set((state) => ({
          history: invoices,
          lastNumberByYear,
          active: invoices.find((d) => d.invoiceNumber === state.active.invoiceNumber) ?? state.active,
        })),
    }),
    {
      name: 'tech-invoice-studio:invoices',
      partialize: (state) => ({
        active: state.active,
        history: state.history,
        lastNumberByYear: state.lastNumberByYear,
        pageSize: state.pageSize,
      }),
    },
  ),
);

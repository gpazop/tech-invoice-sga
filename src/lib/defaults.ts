import type { InvoiceDocument, Party } from '../types/invoice';
import { addDaysIso, todayIso } from './formatters';

// NOTA PÚBLICA: este archivo solo contiene PLACEHOLDERS para clones públicos.
// Tus datos reales se cargan desde la UI y viven únicamente en el `localStorage`
// de tu navegador y en tus backups .json locales (nunca en el repo).
// Ver docs/ARCHITECTURE.md §1.3 y §5.
export const DEFAULT_ISSUER: Party = {
  legalName: 'Tu Nombre o Razón Social',
  tradeName: 'Tu Marca',
  taxIdLabel: 'RUC',
  taxId: '12345678901',
  addressLine1: 'Calle Ejemplo 123',
  city: 'Tu Ciudad',
  postalCode: '00000',
  country: 'Perú',
  email: 'tu-correo@ejemplo.com',
};

/** Cliente de ejemplo (placeholder, sin datos reales). */
export const EXAMPLE_CLIENT: Party = {
  legalName: 'Northwind Labs Inc.',
  tradeName: 'Northwind',
  taxIdLabel: 'EIN',
  taxId: '12-3456789',
  addressLine1: '1200 Congress Ave, Suite 400',
  city: 'Austin, TX',
  postalCode: '78701',
  country: 'United States',
  email: 'accounts-payable@northwind.example.com',
};

export const DEFAULT_LEGAL_TERMS =
  'Pago al contado contra entrega del servicio (plazo máximo: 7 días calendario). Cualquier retención de impuestos aplicable se regirá por la normativa vigente. [Edita esta cláusula con tus términos reales desde el editor.]';

export const DEFAULT_NOTES =
  'Condiciones de pago: 7 días calendario. Por favor incluye el número de factura en la referencia de tu transferencia.';

export const BANK_FEES_CLAUSE =
  'Las comisiones bancarias y de intermediación son responsabilidad del pagador (instrucción OUR).';

export function createDefaultInvoice(invoiceNumber: string): InvoiceDocument {
  const issueDate = todayIso();
  return {
    schemaVersion: 1,
    invoiceNumber,
    issueDate,
    dueDate: addDaysIso(issueDate, 7),
    currency: 'PEN',
    status: 'DRAFT',
    language: 'es',
    issuer: { ...DEFAULT_ISSUER },
    client: { ...EXAMPLE_CLIENT },
    items: [
      {
        id: crypto.randomUUID(),
        description: 'Servicios profesionales independientes',
        subDescription: 'Periodo según detalle acordado con el cliente',
        quantity: 1,
        unit: 'units',
        unitPrice: 0,
      },
    ],
    discountPercent: 0,
    // Escenario: recibo por honorarios — exonerado/inafecto de IGV.
    taxRate: 0,
    taxLabel: 'IGV (0% — Exonerado / Inafecto)',
    paymentDetails: {
      method: 'LOCAL_PE',
      beneficiaryName: 'Tu Nombre Completo',
      bankName: 'Tu Banco (ej. BCP)',
      accountNumber: '000-0000000000',
      cci: '0000-0000-0000-0000',
    },
    notes: DEFAULT_NOTES,
    legalTerms: `${DEFAULT_LEGAL_TERMS} ${BANK_FEES_CLAUSE}`,
  };
}

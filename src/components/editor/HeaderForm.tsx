import { useInvoiceStore } from '../../store/useInvoiceStore';
import type { Currency, InvoiceLanguage, InvoiceStatus } from '../../types/invoice';
import { Field, SectionTitle, Select, TextInput } from './fields';

const STATUSES: InvoiceStatus[] = ['DRAFT', 'SENT', 'PAID', 'VOID'];
const CURRENCIES: Currency[] = ['USD', 'EUR', 'PEN'];

export function HeaderForm() {
  const active = useInvoiceStore((s) => s.active);
  const updateActive = useInvoiceStore((s) => s.updateActive);

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <SectionTitle>Zona A · Encabezado</SectionTitle>
      <div className="grid grid-cols-2 gap-3">
        <Field label="N° de factura" htmlFor="invoiceNumber">
          <TextInput
            id="invoiceNumber"
            value={active.invoiceNumber}
            onChange={(e) => updateActive({ invoiceNumber: e.target.value })}
            placeholder="INV-2026-0001"
          />
        </Field>
        <Field label="PO Number (opcional)" htmlFor="poNumber">
          <TextInput
            id="poNumber"
            value={active.poNumber ?? ''}
            onChange={(e) => updateActive({ poNumber: e.target.value })}
            placeholder="PO-12345"
          />
        </Field>
        <Field label="Fecha de emisión" htmlFor="issueDate">
          <TextInput
            id="issueDate"
            type="date"
            value={active.issueDate}
            onChange={(e) => updateActive({ issueDate: e.target.value })}
          />
        </Field>
        <Field label="Fecha de vencimiento" htmlFor="dueDate">
          <TextInput
            id="dueDate"
            type="date"
            value={active.dueDate}
            onChange={(e) => updateActive({ dueDate: e.target.value })}
          />
        </Field>
        <Field label="Moneda" htmlFor="currency">
          <Select
            id="currency"
            value={active.currency}
            onChange={(e) => updateActive({ currency: e.target.value as Currency })}
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Estado" htmlFor="status">
          <Select
            id="status"
            value={active.status}
            onChange={(e) => updateActive({ status: e.target.value as InvoiceStatus })}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
        <div className="col-span-2">
          <Field label="Idioma del documento (PDF)" htmlFor="language">
            <Select
              id="language"
              value={active.language ?? 'es'}
              onChange={(e) => updateActive({ language: e.target.value as InvoiceLanguage })}
            >
              <option value="es">ES — Español (Perú / Latinoamérica)</option>
              <option value="en">EN — English (extranjero)</option>
            </Select>
          </Field>
        </div>
      </div>
    </section>
  );
}

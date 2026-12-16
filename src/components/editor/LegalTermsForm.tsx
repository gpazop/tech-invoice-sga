import { useInvoiceStore } from '../../store/useInvoiceStore';
import { Field, SectionTitle, TextArea, TextInput } from './fields';

export function LegalTermsForm() {
  const active = useInvoiceStore((s) => s.active);
  const updateActive = useInvoiceStore((s) => s.updateActive);

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <SectionTitle>Totales · Notas y cláusulas</SectionTitle>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Descuento %" htmlFor="discountPercent">
          <TextInput
            id="discountPercent"
            type="number"
            min={0}
            max={100}
            step="any"
            value={active.discountPercent}
            onChange={(e) => updateActive({ discountPercent: Number(e.target.value) })}
          />
        </Field>
        <Field label="% Impuesto" htmlFor="taxRate">
          <TextInput
            id="taxRate"
            type="number"
            min={0}
            step="any"
            value={active.taxRate}
            onChange={(e) => updateActive({ taxRate: Number(e.target.value) })}
          />
        </Field>
        <div className="col-span-2">
          <Field label="Etiqueta del impuesto" htmlFor="taxLabel">
            <TextInput id="taxLabel" value={active.taxLabel} onChange={(e) => updateActive({ taxLabel: e.target.value })} />
          </Field>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => updateActive({ taxRate: 0, taxLabel: 'IGV (0% — Exonerado / Inafecto)' })}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          Escenario 0%: exonerado / honorarios
        </button>
        <button
          type="button"
          onClick={() => updateActive({ taxRate: 18, taxLabel: 'IGV (18%)' })}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          IGV local 18%
        </button>
        <button
          type="button"
          onClick={() => updateActive({ taxRate: 0, taxLabel: 'Tax (Export 0%)' })}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          Exportación 0%
        </button>
      </div>
      <Field label="Notas (Notes)" htmlFor="notes">
        <TextArea id="notes" value={active.notes ?? ''} onChange={(e) => updateActive({ notes: e.target.value })} />
      </Field>
      <Field label="Términos legales (Terms)" htmlFor="legalTerms">
        <TextArea id="legalTerms" value={active.legalTerms ?? ''} onChange={(e) => updateActive({ legalTerms: e.target.value })} className="min-h-28" />
      </Field>
    </section>
  );
}

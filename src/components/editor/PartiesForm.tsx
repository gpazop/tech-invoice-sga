import { BookmarkPlus, Trash2 } from 'lucide-react';
import { useInvoiceStore } from '../../store/useInvoiceStore';
import { useProfilesStore } from '../../store/useProfilesStore';
import type { Party, TaxIdLabel } from '../../types/invoice';
import { Field, SectionTitle, Select, TextInput } from './fields';

const TAX_LABELS: TaxIdLabel[] = ['RUC', 'EIN', 'VAT', 'Tax ID', 'RFC', 'NIT'];

function PartyFields({
  idPrefix,
  party,
  onChange,
}: {
  idPrefix: string;
  party: Party;
  onChange: (patch: Partial<Party>) => void;
}) {
  const set = (patch: Partial<Party>) => onChange(patch);
  return (
    <div className="grid grid-cols-2 gap-3">
      <Field label="Razón social" htmlFor={`${idPrefix}-legalName`}>
        <TextInput id={`${idPrefix}-legalName`} value={party.legalName} onChange={(e) => set({ legalName: e.target.value })} />
      </Field>
      <Field label="Nombre comercial" htmlFor={`${idPrefix}-tradeName`}>
        <TextInput id={`${idPrefix}-tradeName`} value={party.tradeName ?? ''} onChange={(e) => set({ tradeName: e.target.value })} />
      </Field>
      <Field label="Tipo Tax ID" htmlFor={`${idPrefix}-taxIdLabel`}>
        <Select id={`${idPrefix}-taxIdLabel`} value={party.taxIdLabel} onChange={(e) => set({ taxIdLabel: e.target.value as TaxIdLabel })}>
          {TAX_LABELS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Número Tax ID" htmlFor={`${idPrefix}-taxId`}>
        <TextInput id={`${idPrefix}-taxId`} value={party.taxId} onChange={(e) => set({ taxId: e.target.value })} />
      </Field>
      <div className="col-span-2">
        <Field label="Dirección" htmlFor={`${idPrefix}-addressLine1`}>
          <TextInput id={`${idPrefix}-addressLine1`} value={party.addressLine1} onChange={(e) => set({ addressLine1: e.target.value })} />
        </Field>
      </div>
      <Field label="Ciudad" htmlFor={`${idPrefix}-city`}>
        <TextInput id={`${idPrefix}-city`} value={party.city} onChange={(e) => set({ city: e.target.value })} />
      </Field>
      <Field label="Código postal" htmlFor={`${idPrefix}-postalCode`}>
        <TextInput id={`${idPrefix}-postalCode`} value={party.postalCode} onChange={(e) => set({ postalCode: e.target.value })} />
      </Field>
      <Field label="País" htmlFor={`${idPrefix}-country`}>
        <TextInput id={`${idPrefix}-country`} value={party.country} onChange={(e) => set({ country: e.target.value })} />
      </Field>
      <Field label="Email" htmlFor={`${idPrefix}-email`}>
        <TextInput id={`${idPrefix}-email`} type="email" value={party.email} onChange={(e) => set({ email: e.target.value })} />
      </Field>
    </div>
  );
}

export function PartiesForm() {
  const active = useInvoiceStore((s) => s.active);
  const updateActive = useInvoiceStore((s) => s.updateActive);
  const clients = useProfilesStore((s) => s.clients);
  const setIssuer = useProfilesStore((s) => s.setIssuer);
  const upsertClient = useProfilesStore((s) => s.upsertClient);
  const removeClient = useProfilesStore((s) => s.removeClient);

  const patchIssuer = (patch: Partial<Party>) => {
    const issuer = { ...active.issuer, ...patch };
    updateActive({ issuer });
    setIssuer(issuer);
  };

  const patchClient = (patch: Partial<Party>) => updateActive({ client: { ...active.client, ...patch } });

  const directoryValue = `${active.client.taxIdLabel}|${active.client.taxId}|${active.client.legalName}`;

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <SectionTitle>Zona B · Emisor (From)</SectionTitle>
        <div className="mt-3">
          <PartyFields idPrefix="issuer" party={active.issuer} onChange={patchIssuer} />
        </div>
      </div>

      <div className="border-t border-slate-100 pt-4">
        <SectionTitle>Zona B · Cliente (Bill To)</SectionTitle>
        <div className="mt-3 space-y-3">
          <Field label="Directorio de clientes" htmlFor="client-directory">
            <Select
              id="client-directory"
              value={directoryValue}
              onChange={(e) => {
                const found = clients.find((c) => `${c.taxIdLabel}|${c.taxId}|${c.legalName}` === e.target.value);
                if (found) updateActive({ client: { ...found } });
              }}
            >
              <option value={directoryValue}>— Cliente actual (sin guardar) —</option>
              {clients.map((c) => (
                <option key={`${c.taxIdLabel}-${c.taxId}-${c.legalName}`} value={`${c.taxIdLabel}|${c.taxId}|${c.legalName}`}>
                  {c.legalName} ({c.taxIdLabel} {c.taxId})
                </option>
              ))}
            </Select>
          </Field>
          <PartyFields idPrefix="client" party={active.client} onChange={patchClient} />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => upsertClient(active.client)}
              className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <BookmarkPlus className="h-3.5 w-3.5" /> Guardar en directorio
            </button>
            <button
              type="button"
              onClick={() => removeClient(active.client)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Trash2 className="h-3.5 w-3.5" /> Quitar del directorio
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

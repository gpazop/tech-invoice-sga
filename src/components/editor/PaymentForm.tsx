import { useInvoiceStore } from '../../store/useInvoiceStore';
import type { PaymentMethod } from '../../types/invoice';
import { Field, SectionTitle, Select, TextInput } from './fields';

const METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'LOCAL_PE', label: 'Local Perú (CCI / Yape / Plin / transferencia)' },
  { value: 'SWIFT', label: 'SWIFT / Wire internacional' },
  { value: 'ACH', label: 'ACH (EE. UU.)' },
  { value: 'PAYMENT_LINK', label: 'Enlace de pago (Stripe / Wise / pasarela)' },
];

export function PaymentForm() {
  const active = useInvoiceStore((s) => s.active);
  const updateActive = useInvoiceStore((s) => s.updateActive);
  const details = active.paymentDetails;
  const patch = (p: Partial<typeof details>) => updateActive({ paymentDetails: { ...details, ...p } });

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <SectionTitle>Zona E · Instrucciones de pago</SectionTitle>
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <Field label="Método" htmlFor="pay-method">
            <Select id="pay-method" value={details.method} onChange={(e) => patch({ method: e.target.value as PaymentMethod })}>
              {METHODS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="col-span-2">
          <Field label="Beneficiario" htmlFor="pay-beneficiary">
            <TextInput id="pay-beneficiary" value={details.beneficiaryName} onChange={(e) => patch({ beneficiaryName: e.target.value })} />
          </Field>
        </div>
        {details.method !== 'PAYMENT_LINK' && (
          <>
            <Field label="Banco" htmlFor="pay-bank">
              <TextInput id="pay-bank" value={details.bankName ?? ''} onChange={(e) => patch({ bankName: e.target.value })} />
            </Field>
            <Field label="N° de cuenta / IBAN" htmlFor="pay-account">
              <TextInput id="pay-account" value={details.accountNumber ?? ''} onChange={(e) => patch({ accountNumber: e.target.value })} />
            </Field>
            {details.method === 'SWIFT' && (
              <Field label="SWIFT / BIC" htmlFor="pay-swift">
                <TextInput id="pay-swift" value={details.routingOrSwift ?? ''} onChange={(e) => patch({ routingOrSwift: e.target.value })} />
              </Field>
            )}
            {details.method === 'ACH' && (
              <Field label="Routing (ABA)" htmlFor="pay-routing">
                <TextInput id="pay-routing" value={details.routingOrSwift ?? ''} onChange={(e) => patch({ routingOrSwift: e.target.value })} />
              </Field>
            )}
            {details.method === 'LOCAL_PE' && (
              <Field label="CCI" htmlFor="pay-cci">
                <TextInput id="pay-cci" value={details.cci ?? ''} onChange={(e) => patch({ cci: e.target.value })} />
              </Field>
            )}
            {details.method === 'LOCAL_PE' && (
              <>
                <Field label="N° de Yape (opcional)" htmlFor="pay-yape">
                  <TextInput
                    id="pay-yape"
                    inputMode="tel"
                    value={details.yapeNumber ?? ''}
                    onChange={(e) => patch({ yapeNumber: e.target.value })}
                    placeholder="9xx xxx xxx"
                  />
                </Field>
                <Field label="QR de Yape — imagen oficial (opcional)" htmlFor="pay-yape-qr">
                  <TextInput
                    id="pay-yape-qr"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => patch({ yapeQrUrl: String(reader.result ?? '') });
                      reader.readAsDataURL(file);
                    }}
                  />
                </Field>
                {details.yapeQrUrl && (
                  <div className="col-span-2 flex items-center gap-3">
                    <img src={details.yapeQrUrl} alt="QR de Yape" className="h-16 w-16 rounded border border-slate-200 object-contain" />
                    <button
                      type="button"
                      onClick={() => patch({ yapeQrUrl: '' })}
                      className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      Quitar QR de Yape
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
        {(details.method === 'PAYMENT_LINK' || details.method === 'ACH' || details.method === 'SWIFT') && (
          <div className="col-span-2">
            <Field label="Enlace de pago (opcional)" htmlFor="pay-url">
              <TextInput
                id="pay-url"
                value={details.paymentUrl ?? ''}
                onChange={(e) => patch({ paymentUrl: e.target.value })}
                placeholder="https://buy.stripe.com/…"
              />
            </Field>
          </div>
        )}
      </div>
    </section>
  );
}

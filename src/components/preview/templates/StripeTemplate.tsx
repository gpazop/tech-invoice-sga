import { calculateTotals } from '../../../lib/calculations';
import { formatDate, formatMoney } from '../../../lib/formatters';
import { SgaLogo } from '../../brand/SgaLogo';
import { templateStrings } from '../../../lib/i18n';
import type { InvoiceDocument, Party } from '../../../types/invoice';

function PartyBlock({ title, party }: { title: string; party: Party }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">{title}</p>
      <p className="mt-1.5 text-sm font-semibold text-slate-900">{party.legalName}</p>
      {party.tradeName && <p className="text-sm text-slate-500">{party.tradeName}</p>}
      <p className="mt-1 text-sm text-slate-600">
        {party.taxIdLabel}: {party.taxId}
      </p>
      <address className="mt-1 text-sm not-italic leading-relaxed text-slate-600">
        {party.addressLine1}
        {party.addressLine2 ? <>, {party.addressLine2}</> : null}
        <br />
        {party.city} {party.postalCode}
        <br />
        {party.country}
      </address>
      <p className="mt-1 text-sm text-slate-600">{party.email}</p>
    </div>
  );
}

export function StripeTemplate({ invoice }: { invoice: InvoiceDocument }) {
  const totals = calculateTotals(invoice);
  const { issuer, client, paymentDetails } = invoice;
  const lang = invoice.language ?? 'es';
  const t = templateStrings(lang);
  const isVoid = invoice.status === 'VOID';
  const dueLabel = `${t.duePreposition} ${formatDate(invoice.dueDate, lang)}`;
  const issuerName = issuer.tradeName ?? issuer.legalName;

  return (
    <article className="relative flex min-h-full flex-col px-12 py-10 text-slate-900">
      {isVoid && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="-rotate-12 rounded border-4 border-red-600 px-6 py-2 text-5xl font-black tracking-widest text-red-600/80">
            {t.voidStamp}
          </span>
        </span>
      )}

      {/* Zona A */}
      <header className="flex items-start justify-between gap-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t.title}</h1>
          <p className="mt-1 text-sm text-slate-500">{t.subtitle}</p>
          {issuer.logoUrl ? (
            <img src={issuer.logoUrl} alt={issuerName} className="mt-4 max-h-12 object-contain" />
          ) : issuer.tradeName?.trim().toUpperCase() === 'SGA' ? (
            <SgaLogo className="mt-3 h-11 w-11 text-slate-900" />
          ) : issuer.tradeName ? (
            <p className="mt-4 text-lg font-semibold text-slate-800">{issuer.tradeName}</p>
          ) : null}
        </div>
        <dl className="space-y-1 text-right text-sm">
          <div>
            <dt className="inline text-slate-400">{t.invoiceNumber} </dt>
            <dd className="inline font-semibold">{invoice.invoiceNumber}</dd>
          </div>
          {invoice.poNumber && (
            <div>
              <dt className="inline text-slate-400">{t.poNumber} </dt>
              <dd className="inline font-semibold">{invoice.poNumber}</dd>
            </div>
          )}
          <div>
            <dt className="inline text-slate-400">{t.issueDate} </dt>
            <dd className="inline">{formatDate(invoice.issueDate, lang)}</dd>
          </div>
          <div>
            <dt className="inline text-slate-400">{t.dueDate} </dt>
            <dd className="inline">{formatDate(invoice.dueDate, lang)}</dd>
          </div>
          <div>
            <dt className="inline text-slate-400">{t.status} </dt>
            <dd className="inline font-semibold">{t.statusLabels[invoice.status]}</dd>
          </div>
        </dl>
      </header>

      {/* Zona B */}
      <section className="mt-6 grid grid-cols-2 gap-8">
        <PartyBlock title={t.from} party={issuer} />
        <PartyBlock title={t.billTo} party={client} />
      </section>

      {/* Zona C */}
      <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-slate-900 px-6 py-4 text-white">
        <p className="text-xl font-semibold">
          {formatMoney(totals.total, invoice.currency)}{' '}
          <span className="text-base font-normal text-slate-300">
            {invoice.currency} {dueLabel}
          </span>
        </p>
        {paymentDetails.paymentUrl && (
          <a
            href={paymentDetails.paymentUrl}
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-900"
            target="_blank"
            rel="noreferrer"
          >
            {t.payOnline}
          </a>
        )}
      </section>

      {/* Zona D */}
      <section className="mt-6">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-[11px] uppercase tracking-widest text-slate-400">
              <th className="pb-2 pr-4 font-semibold">{t.description}</th>
              <th className="pb-2 pr-4 text-right font-semibold">{t.quantity}</th>
              <th className="pb-2 pr-4 text-right font-semibold">{t.unitPrice}</th>
              <th className="pb-2 text-right font-semibold">{t.amount}</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item) => (
              <tr key={item.id} className="border-b border-slate-100 align-top">
                <td className="py-2.5 pr-4">
                  <p className="font-medium text-slate-900">{item.description || '—'}</p>
                  {item.subDescription && <p className="mt-0.5 text-slate-500">{item.subDescription}</p>}
                </td>
                <td className="py-2.5 pr-4 text-right text-slate-600">
                  {item.quantity} <span className="text-slate-400">{t.unitLabels[item.unit]}</span>
                </td>
                <td className="py-2.5 pr-4 text-right text-slate-600">{formatMoney(item.unitPrice, invoice.currency)}</td>
                <td className="py-2.5 text-right font-medium">{formatMoney(item.quantity * item.unitPrice, invoice.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="ml-auto mt-5 w-64 space-y-1.5 text-sm">
          <div className="flex justify-between text-slate-600">
            <dt>{t.subtotal}</dt>
            <dd>{formatMoney(totals.subtotal, invoice.currency)}</dd>
          </div>
          {totals.discountAmount > 0 && (
            <div className="flex justify-between text-slate-600">
              <dt>
                {t.discount} ({invoice.discountPercent}%)
              </dt>
              <dd>−{formatMoney(totals.discountAmount, invoice.currency)}</dd>
            </div>
          )}
          <div className="flex justify-between text-slate-600">
            <dt>{invoice.taxLabel || 'Tax'}</dt>
            <dd>{formatMoney(totals.taxAmount, invoice.currency)}</dd>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold">
            <dt>
              {t.amountDue} ({invoice.currency})
            </dt>
            <dd>{formatMoney(totals.total, invoice.currency)}</dd>
          </div>
        </dl>
      </section>

      {/* Zona E */}
      <footer className="invoice-zone-e mt-auto pt-8">
        <div className="grid grid-cols-5 gap-8 border-t border-slate-200 pt-6">
          <div className="col-span-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">{t.paymentInstructions}</h2>
            <dl className="mt-2 space-y-1 text-sm text-slate-700">
              <div className="flex gap-2">
                <dt className="w-28 shrink-0 text-slate-400">{t.beneficiary}</dt>
                <dd className="font-medium">{paymentDetails.beneficiaryName}</dd>
              </div>
              {paymentDetails.bankName && (
                <div className="flex gap-2">
                  <dt className="w-28 shrink-0 text-slate-400">{t.bank}</dt>
                  <dd>{paymentDetails.bankName}</dd>
                </div>
              )}
              {paymentDetails.method === 'LOCAL_PE' && paymentDetails.cci && (
                <div className="flex gap-2">
                  <dt className="w-28 shrink-0 text-slate-400">CCI</dt>
                  <dd className="font-medium">{paymentDetails.cci}</dd>
                </div>
              )}
              {paymentDetails.method === 'LOCAL_PE' && paymentDetails.yapeNumber && (
                <div className="flex gap-2">
                  <dt className="w-28 shrink-0 text-slate-400">{t.yapeNumberLabel}</dt>
                  <dd className="font-semibold">{paymentDetails.yapeNumber}</dd>
                </div>
              )}
              {paymentDetails.accountNumber && (
                <div className="flex gap-2">
                  <dt className="w-28 shrink-0 text-slate-400">
                    {paymentDetails.method === 'SWIFT' ? t.accountIban : t.account}
                  </dt>
                  <dd>{paymentDetails.accountNumber}</dd>
                </div>
              )}
              {paymentDetails.routingOrSwift && (
                <div className="flex gap-2">
                  <dt className="w-28 shrink-0 text-slate-400">
                    {paymentDetails.method === 'ACH' ? t.routing : t.swift}
                  </dt>
                  <dd>{paymentDetails.routingOrSwift}</dd>
                </div>
              )}
              {paymentDetails.method === 'PAYMENT_LINK' && paymentDetails.paymentUrl && (
                <div className="flex gap-2">
                  <dt className="w-28 shrink-0 text-slate-400">{t.payOnline}</dt>
                  <dd>
                    <a href={paymentDetails.paymentUrl} className="text-indigo-600 underline" target="_blank" rel="noreferrer">
                      {paymentDetails.paymentUrl}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </div>
          {paymentDetails.method === 'LOCAL_PE' && (paymentDetails.yapeQrUrl || paymentDetails.yapeNumber) && (
            <div className="col-span-2 self-start break-inside-avoid rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-center">
                <p className="text-[11px] font-bold uppercase tracking-widest text-purple-700">{t.yape}</p>
                {paymentDetails.yapeQrUrl ? (
                  <img
                    src={paymentDetails.yapeQrUrl}
                    alt={t.yapeScan}
                    className="mx-auto mt-2 h-24 w-24 object-contain"
                  />
                ) : (
                  <p className="mt-2 text-lg font-bold tracking-wide text-slate-900">{paymentDetails.yapeNumber}</p>
                )}
                <p className="mt-1.5 text-xs font-medium text-slate-700">{t.yapeScan}</p>
                <p className="text-[11px] text-slate-400">{t.yapeExclusive}</p>
              </div>
            )}
        </div>
        <div className="invoice-notes-row mt-4 grid grid-cols-3 gap-8 border-t border-slate-100 pt-4">
          {invoice.notes && (
            <div className="col-span-1 break-inside-avoid">
              <h2 className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">{t.notes}</h2>
              <p className="mt-1 whitespace-pre-line text-[13px] leading-normal">{invoice.notes}</p>
            </div>
          )}
          {invoice.legalTerms && (
            <div className={`${invoice.notes ? 'col-span-2' : 'col-span-3'} break-inside-avoid`}>
              <h2 className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">{t.terms}</h2>
              <p className="mt-1 whitespace-pre-line text-[13px] leading-normal">{invoice.legalTerms}</p>
            </div>
          )}
        </div>
        {/* Pie de página fijo: en pantalla cierra la hoja; en impresión @media print lo fija al pie de cada página (ver print.css). */}
        <p className="invoice-page-footer mt-8 text-center text-xs text-slate-400">
          {t.footer(issuerName, invoice.invoiceNumber)}
        </p>
      </footer>
    </article>
  );
}

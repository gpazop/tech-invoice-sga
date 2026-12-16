import { HeaderForm } from '../components/editor/HeaderForm';
import { LegalTermsForm } from '../components/editor/LegalTermsForm';
import { LineItemsForm } from '../components/editor/LineItemsForm';
import { PartiesForm } from '../components/editor/PartiesForm';
import { PaymentForm } from '../components/editor/PaymentForm';
import { InvoiceCanvas } from '../components/preview/InvoiceCanvas';
import { ActionBar } from '../components/toolbar/ActionBar';

export default function App() {
  return (
    <div className="app-root flex min-h-screen flex-col bg-slate-100">
      <div className="app-chrome">
        <ActionBar />
      </div>

      <div className="app-workspace flex flex-1 flex-col gap-4 overflow-auto p-4 lg:flex-row lg:overflow-hidden print:block print:overflow-visible print:p-0">
        <aside
          aria-label="Editor de factura"
          className="app-editor w-full shrink-0 space-y-4 overflow-visible lg:w-[440px] lg:overflow-y-auto lg:pr-1 print:hidden"
        >
          <HeaderForm />
          <PartiesForm />
          <LineItemsForm />
          <PaymentForm />
          <LegalTermsForm />
          <p className="px-1 pb-4 text-xs leading-relaxed text-slate-400">
            Documento comercial (Commercial Invoice). No reemplaza una factura electrónica SUNAT. Los datos se guardan
            solo en este navegador (localStorage).
          </p>
        </aside>

        <main aria-label="Vista previa del invoice" className="flex-1 overflow-auto pb-8 print:overflow-visible print:pb-0">
          <InvoiceCanvas />
        </main>
      </div>
    </div>
  );
}

import { useInvoiceStore } from '../../store/useInvoiceStore';
import { StripeTemplate } from './templates/StripeTemplate';

/** Lienzo A4 (794×1123) o US Letter (816×1056) a 96dpi. El @page de impresión se genera según pageSize. */
const SIZES = {
  A4: { width: 794, minHeight: 1123, css: 'A4' },
  Letter: { width: 816, minHeight: 1056, css: 'Letter' },
} as const;

export function InvoiceCanvas() {
  const active = useInvoiceStore((s) => s.active);
  const pageSize = useInvoiceStore((s) => s.pageSize);
  const size = SIZES[pageSize];

  return (
    <div className="print-area">
      <style>{`@media print { @page { size: ${size.css}; margin: 0; } }`}</style>
      <div
        data-page-size={pageSize}
        style={{ width: size.width, minHeight: size.minHeight }}
        className="mx-auto bg-white shadow-xl ring-1 ring-slate-200 print:shadow-none print:ring-0"
      >
        <StripeTemplate invoice={active} />
      </div>
    </div>
  );
}

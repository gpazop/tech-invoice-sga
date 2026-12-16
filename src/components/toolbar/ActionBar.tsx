import { Download, FilePlus2, History, Printer, Save, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { calculateTotals } from '../../lib/calculations';
import { formatMoney } from '../../lib/formatters';
import { backupFilename, buildBackup, downloadJson, importBackupFile } from '../../store/storage';
import { useInvoiceStore } from '../../store/useInvoiceStore';
import { useProfilesStore } from '../../store/useProfilesStore';
import type { PageSize } from '../../types/invoice';

const buttonClass =
  'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition';
const primaryClass = `${buttonClass} bg-indigo-600 text-white hover:bg-indigo-700`;
const ghostClass = `${buttonClass} border border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700`;

export function ActionBar() {
  const active = useInvoiceStore((s) => s.active);
  const history = useInvoiceStore((s) => s.history);
  const lastNumberByYear = useInvoiceStore((s) => s.lastNumberByYear);
  const pageSize = useInvoiceStore((s) => s.pageSize);
  const setPageSize = useInvoiceStore((s) => s.setPageSize);
  const newInvoice = useInvoiceStore((s) => s.newInvoice);
  const saveToHistory = useInvoiceStore((s) => s.saveToHistory);
  const loadInvoice = useInvoiceStore((s) => s.loadInvoice);
  const removeFromHistory = useInvoiceStore((s) => s.removeFromHistory);
  const hydrateInvoices = useInvoiceStore((s) => s.hydrateBackup);
  const issuer = useProfilesStore((s) => s.issuer);
  const clients = useProfilesStore((s) => s.clients);
  const hydrateProfiles = useProfilesStore((s) => s.hydrateBackup);

  const fileRef = useRef<HTMLInputElement>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSave = () => {
    const result = saveToHistory();
    setMessage(result.ok ? `Guardada ${active.invoiceNumber} en el historial local.` : result.error);
  };

  const handleExportBackup = () => {
    downloadJson(
      backupFilename(),
      buildBackup({ issuer, clients, invoices: history, lastNumberByYear }),
    );
    setMessage('Respaldo exportado. Guárdalo fuera del repo (contiene datos reales).');
  };

  const handleImport = async (file: File) => {
    try {
      const backup = await importBackupFile(file);
      hydrateProfiles(backup.issuer, backup.clients);
      hydrateInvoices(backup.invoices, backup.lastNumberByYear);
      setMessage(`Respaldo importado: ${backup.invoices.length} factura(s), ${backup.clients.length} cliente(s).`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'No se pudo importar el respaldo.');
    }
  };

  return (
    <div className="print:hidden">
      <div className="flex flex-wrap items-center gap-2 bg-slate-900 px-4 py-2.5 text-white">
        <span className="mr-1 text-sm font-bold tracking-tight">
          Tech Invoice Studio <span className="font-normal text-slate-400">· SGA</span>
        </span>
        <button type="button" className={ghostClass} onClick={newInvoice}>
          <FilePlus2 className="h-3.5 w-3.5" /> Nuevo
        </button>
        <button type="button" className={primaryClass} onClick={handleSave}>
          <Save className="h-3.5 w-3.5" /> Guardar
        </button>
        <button type="button" className={ghostClass} onClick={() => setShowHistory((v) => !v)}>
          <History className="h-3.5 w-3.5" /> Historial ({history.length})
        </button>
        <button type="button" className={primaryClass} onClick={() => window.print()}>
          <Printer className="h-3.5 w-3.5" /> Exportar PDF
        </button>
        <button type="button" className={ghostClass} onClick={handleExportBackup}>
          <Download className="h-3.5 w-3.5" /> Backup JSON
        </button>
        <button type="button" className={ghostClass} onClick={() => fileRef.current?.click()}>
          <Upload className="h-3.5 w-3.5" /> Importar backup
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-label="Importar respaldo JSON"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleImport(file);
            e.target.value = '';
          }}
        />
        <span className="ml-auto inline-flex items-center gap-2 text-xs text-slate-300">
          <label htmlFor="page-size">Papel:</label>
          <select
            id="page-size"
            value={pageSize}
            onChange={(e) => setPageSize(e.target.value as PageSize)}
            className="rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs font-semibold text-white"
          >
            <option value="A4">A4</option>
            <option value="Letter">US Letter</option>
          </select>
        </span>
      </div>

      {message && (
        <p className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900" role="status">
          {message}
        </p>
      )}

      {showHistory && (
        <div className="border-b border-slate-200 bg-white px-4 py-3 print:hidden">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">Historial local</h2>
          {history.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">Aún no hay facturas guardadas. Usa “Guardar” tras editar.</p>
          ) : (
            <ul className="mt-2 divide-y divide-slate-100">
              {history.map((doc) => (
                <li key={doc.invoiceNumber} className="flex flex-wrap items-center gap-3 py-2 text-sm">
                  <span className="font-semibold">{doc.invoiceNumber}</span>
                  <span className="text-slate-600">{doc.client.legalName}</span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600">{doc.status}</span>
                  <span className="ml-auto font-medium">{formatMoney(calculateTotals(doc).total, doc.currency)}</span>
                  <button
                    type="button"
                    onClick={() => loadInvoice(doc.invoiceNumber)}
                    className="rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Abrir
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`¿Eliminar ${doc.invoiceNumber} del historial? El correlativo no se reutiliza.`)) {
                        removeFromHistory(doc.invoiceNumber);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Eliminar
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

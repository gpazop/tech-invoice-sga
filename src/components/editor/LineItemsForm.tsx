import { Plus, Trash2 } from 'lucide-react';
import { calculateTotals, lineAmount } from '../../lib/calculations';
import { formatMoney } from '../../lib/formatters';
import { useInvoiceStore } from '../../store/useInvoiceStore';
import type { LineItem, LineItemUnit } from '../../types/invoice';
import { Field, SectionTitle, Select, TextInput } from './fields';

const UNITS: LineItemUnit[] = ['hrs', 'units', 'months', 'milestone'];

export function LineItemsForm() {
  const active = useInvoiceStore((s) => s.active);
  const updateActive = useInvoiceStore((s) => s.updateActive);
  const totals = calculateTotals(active);

  const patchItem = (id: string, patch: Partial<LineItem>) =>
    updateActive({ items: active.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) });

  const addItem = () =>
    updateActive({
      items: [
        ...active.items,
        { id: crypto.randomUUID(), description: '', quantity: 1, unit: 'units', unitPrice: 0 },
      ],
    });

  const removeItem = (id: string) => updateActive({ items: active.items.filter((it) => it.id !== id) });

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <SectionTitle>Zona D · Conceptos</SectionTitle>
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" /> Agregar ítem
        </button>
      </div>

      <div className="space-y-3">
        {active.items.map((item, index) => (
          <div key={item.id} className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Ítem {index + 1}</span>
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-800"
                aria-label={`Eliminar ítem ${index + 1}`}
              >
                <Trash2 className="h-3.5 w-3.5" /> Eliminar
              </button>
            </div>
            <Field label="Descripción" htmlFor={`item-desc-${item.id}`}>
              <TextInput
                id={`item-desc-${item.id}`}
                value={item.description}
                onChange={(e) => patchItem(item.id, { description: e.target.value })}
                placeholder="Software Development Services — Sprint 12"
              />
            </Field>
            <Field label="Subdescripción / periodo (opcional)" htmlFor={`item-sub-${item.id}`}>
              <TextInput
                id={`item-sub-${item.id}`}
                value={item.subDescription ?? ''}
                onChange={(e) => patchItem(item.id, { subDescription: e.target.value })}
                placeholder="Period: Dec 1 – Dec 15, 2026"
              />
            </Field>
            <div className="grid grid-cols-4 gap-2">
              <Field label="Cant." htmlFor={`item-qty-${item.id}`}>
                <TextInput
                  id={`item-qty-${item.id}`}
                  type="number"
                  min={0}
                  step="any"
                  value={item.quantity}
                  onChange={(e) => patchItem(item.id, { quantity: Number(e.target.value) })}
                />
              </Field>
              <Field label="Unidad" htmlFor={`item-unit-${item.id}`}>
                <Select
                  id={`item-unit-${item.id}`}
                  value={item.unit}
                  onChange={(e) => patchItem(item.id, { unit: e.target.value as LineItemUnit })}
                >
                  {UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Precio unit." htmlFor={`item-price-${item.id}`}>
                <TextInput
                  id={`item-price-${item.id}`}
                  type="number"
                  min={0}
                  step="any"
                  value={item.unitPrice}
                  onChange={(e) => patchItem(item.id, { unitPrice: Number(e.target.value) })}
                />
              </Field>
              <Field label="Importe" htmlFor={`item-amount-${item.id}`}>
                <TextInput
                  id={`item-amount-${item.id}`}
                  readOnly
                  tabIndex={-1}
                  value={formatMoney(lineAmount(item.quantity, item.unitPrice), active.currency)}
                  className="bg-slate-100"
                />
              </Field>
            </div>
          </div>
        ))}
      </div>

      <dl className="space-y-1 border-t border-slate-100 pt-3 text-sm text-slate-600">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd>{formatMoney(totals.subtotal, active.currency)}</dd>
        </div>
        {totals.discountAmount > 0 && (
          <div className="flex justify-between">
            <dt>Descuento ({active.discountPercent}%)</dt>
            <dd>−{formatMoney(totals.discountAmount, active.currency)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt>{active.taxLabel || 'Tax'}</dt>
          <dd>{formatMoney(totals.taxAmount, active.currency)}</dd>
        </div>
        <div className="flex justify-between text-base font-bold text-slate-900">
          <dt>Amount Due</dt>
          <dd>{formatMoney(totals.total, active.currency)}</dd>
        </div>
      </dl>
    </section>
  );
}

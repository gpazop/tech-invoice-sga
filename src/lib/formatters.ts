import type { Currency } from '../types/invoice';

const LOCALE_BY_CURRENCY: Record<Currency, string> = {
  USD: 'en-US',
  EUR: 'es-ES',
  PEN: 'es-PE',
};

export function formatMoney(amount: number, currency: Currency): string {
  return new Intl.NumberFormat(LOCALE_BY_CURRENCY[currency], {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** "2026-12-15" → "Dec 15, 2026" (en) o "15 dic 2026" (es). */
export function formatDate(isoDate: string, locale: 'en' | 'es' = 'en'): string {
  if (!isoDate) return '—';
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'es-PE', {
    ...(locale === 'en'
      ? { month: 'short' as const, day: 'numeric' as const, year: 'numeric' as const }
      : { day: 'numeric' as const, month: 'short' as const, year: 'numeric' as const }),
  }).format(date);
}

export function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function addDaysIso(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00`);
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

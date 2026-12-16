import { parseBackup } from '../schemas/invoice.schema';
import type { BackupDocument } from '../types/invoice';

export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function buildBackup(input: Omit<BackupDocument, 'schemaVersion' | 'exportedAt'>): BackupDocument {
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    ...input,
  };
}

export function backupFilename(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `sga-invoice-backup-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}.json`;
}

/** Lee un .json de respaldo; valida con Zod antes de hidratar (ARCHITECTURE §5.2). */
export async function importBackupFile(file: File): Promise<BackupDocument> {
  let raw: unknown;
  try {
    raw = JSON.parse(await file.text());
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }
  try {
    return parseBackup(raw);
  } catch {
    throw new Error('El respaldo no cumple el esquema schemaVersion 1. Revisa que sea un backup de Tech Invoice Studio.');
  }
}

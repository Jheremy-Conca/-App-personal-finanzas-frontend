export const CSV_DATASETS = [
  { key: 'movimientos', label: 'Movimientos' },
  { key: 'fondos', label: 'Fondos' },
  { key: 'metas', label: 'Metas' },
  { key: 'plan', label: 'Plan mensual' },
  { key: 'prestamo', label: 'Préstamo' },
] as const

export interface BackupSummary {
  exportedAt: string | null
  counts: { label: string; count: number }[]
}

/** Lee el texto de un archivo de respaldo y devuelve el objeto + un resumen para mostrar antes de restaurar. */
export function parseBackupText(text: string): { backup: Record<string, unknown>; summary: BackupSummary } {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('El archivo no es un JSON válido.')
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('El archivo no parece un respaldo de Finanzas.')
  }
  const obj = parsed as Record<string, unknown>
  const arr = (k: string): number => (Array.isArray(obj[k]) ? (obj[k] as unknown[]).length : 0)
  if (!Array.isArray(obj.funds) || !Array.isArray(obj.movements)) {
    throw new Error('El archivo no parece un respaldo de Finanzas (faltan fondos o movimientos).')
  }
  return {
    backup: obj,
    summary: {
      exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : null,
      counts: [
        { label: 'Fondos', count: arr('funds') },
        { label: 'Movimientos', count: arr('movements') },
        { label: 'Metas', count: arr('goals') },
        { label: 'Planes mensuales', count: arr('plans') },
        { label: 'Categorías', count: arr('categories') },
      ],
    },
  }
}

export const RESTORE_WORD = 'RESTAURAR'
export const canRestore = (typed: string): boolean => typed.trim() === RESTORE_WORD

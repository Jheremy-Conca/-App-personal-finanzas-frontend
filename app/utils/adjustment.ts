export const NOTE_PREFIX = 'Corrección de saldo: '
export const MAX_REASON = 250

export interface AdjustmentPlan {
  /** Diferencia en céntimos: positiva suma al fondo, negativa resta. */
  diffCents: number
  /** El ajuste se registra siempre como un monto positivo y un lado (destino suma, origen resta). */
  side: 'to' | 'from' | null
  amountCents: number
}

/** Qué movimiento de ajuste hace falta para que el saldo pase de `currentCents` a `realCents`. */
export function planAdjustment(currentCents: number, realCents: number): AdjustmentPlan {
  const diffCents = realCents - currentCents
  if (diffCents === 0) return { diffCents, side: null, amountCents: 0 }
  return { diffCents, side: diffCents > 0 ? 'to' : 'from', amountCents: Math.abs(diffCents) }
}

/** Texto de la nota del ajuste (la API exige un motivo). null si el motivo está vacío o es muy largo. */
export function adjustmentNote(reason: string): string | null {
  const text = reason.trim().replace(/\s+/g, ' ')
  if (!text || text.length > MAX_REASON) return null
  return `${NOTE_PREFIX}${text}`
}

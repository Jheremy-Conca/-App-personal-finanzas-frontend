export interface SourceFund {
  id: string
  name: string
  kind: string
  balanceCents: number
}

/** Fondos desde los que se puede gastar a diario, en orden de preferencia. */
export function spendableFunds(funds: SourceFund[], first: 'PERSONAL' | 'AVAILABLE' = 'PERSONAL'): SourceFund[] {
  const rank = (f: SourceFund) => (f.kind === first ? 0 : f.kind === 'PERSONAL' || f.kind === 'AVAILABLE' ? 1 : 9)
  return funds.filter((f) => rank(f) < 9).sort((a, b) => rank(a) - rank(b))
}

/**
 * Fondo del que sale el gasto: el primero (Gastos personales, luego Disponible) que alcance.
 * Si ninguno alcanza, el de mayor saldo (la API avisará si de verdad falta).
 */
export function pickSourceFund(candidates: SourceFund[], amountCents: number | null): SourceFund | undefined {
  if (candidates.length === 0) return undefined
  if (amountCents === null) return candidates[0]
  const enough = candidates.find((f) => f.balanceCents >= amountCents)
  if (enough) return enough
  return [...candidates].sort((a, b) => b.balanceCents - a.balanceCents)[0]
}

export const ANT_CATEGORY = 'Hormiga'

/** Categorías: Hormiga primero (el gasto de todos los días), luego la última usada. */
export function sortCategories<T extends { id: string; name?: string }>(categories: T[], lastId: string | null): T[] {
  const rank = (c: T) => (c.name === ANT_CATEGORY ? 0 : c.id === lastId ? 1 : 2)
  return [...categories].sort((a, b) => rank(a) - rank(b))
}

/** Fondo al que entra un ingreso del día a día: Disponible (cuenta en "Puedes gastar"). */
export function incomeFund<T extends { kind: string }>(funds: T[]): T | undefined {
  return funds.find((f) => f.kind === 'AVAILABLE')
}

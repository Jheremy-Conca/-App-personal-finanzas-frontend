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

/** Categorías con la última usada primero (menos toques para el gasto de siempre). */
export function sortCategories<T extends { id: string }>(categories: T[], lastId: string | null): T[] {
  if (!lastId) return categories
  return [...categories].sort((a, b) => Number(b.id === lastId) - Number(a.id === lastId))
}

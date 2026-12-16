export interface PayLine {
  id: string
  source: 'SALARY' | 'GRATIFICATION'
  amountCents: number
}

export interface PaydayBalance {
  allocatedCents: number
  /** Lo que falta para cubrir el reparto (se calcula por separado para sueldo y gratificación). */
  shortfallCents: number
  /** Lo que sobra y quedaría en "Disponible". Solo tiene sentido si no falta nada. */
  surplusCents: number
  ok: boolean
}

/** Misma regla que la API: el reparto no puede pasar del dinero que entra. */
export function paydayBalance(salaryCents: number, gratificationCents: number, lines: PayLine[]): PaydayBalance {
  const sum = (source: PayLine['source']) => lines.filter((l) => l.source === source).reduce((s, l) => s + l.amountCents, 0)
  const salaryLines = sum('SALARY')
  const gratLines = sum('GRATIFICATION')
  const shortfallCents = Math.max(0, salaryLines - salaryCents) + Math.max(0, gratLines - gratificationCents)
  const surplusCents = salaryCents + gratificationCents - salaryLines - gratLines
  return { allocatedCents: salaryLines + gratLines, shortfallCents, surplusCents, ok: shortfallCents === 0 }
}

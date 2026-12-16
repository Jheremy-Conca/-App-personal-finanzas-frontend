/** 'YYYY-MM' → 'enero de 2027' (siempre en español). */
export function formatMonth(month: string): string {
  const [year, m] = month.split('-').map(Number) as [number, number]
  return new Intl.DateTimeFormat('es-PE', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, m - 1, 1)),
  )
}

/** Hoy en Lima como 'YYYY-MM-DD' (no el día de UTC: a las 8 pm en Lima, UTC ya es "mañana"). */
export function todayInLima(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(now)
}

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

/** 'YYYY-MM-DD' → '16 dic 2026'. */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number]
  return new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(y, m - 1, d)),
  )
}

/** 'YYYY-MM' → 'Enero de 2027' (solo la primera letra en mayúscula, para títulos). */
export function formatMonthTitle(month: string): string {
  const text = formatMonth(month)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

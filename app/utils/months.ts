/** Mes actual en Lima como 'YYYY-MM'. */
export function currentMonthInLima(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(now).slice(0, 7)
}

/** Suma (o resta) meses a 'YYYY-MM'. */
export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number) as [number, number]
  const idx = y * 12 + (m - 1) + delta
  const ny = Math.floor(idx / 12)
  return `${ny}-${String((idx % 12) + 1).padStart(2, '0')}`
}

/** Primer y último día del mes: ['2027-02-01', '2027-02-28']. */
export function monthBounds(month: string): [string, string] {
  const [y, m] = month.split('-').map(Number) as [number, number]
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate()
  return [`${month}-01`, `${month}-${String(last).padStart(2, '0')}`]
}

/** 'YYYY-MM' → 'ene' (abreviatura corta para ejes). */
export function shortMonth(month: string): string {
  const [y, m] = month.split('-').map(Number) as [number, number]
  return new Intl.DateTimeFormat('es-PE', { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1))).replace('.', '').toLowerCase()
}

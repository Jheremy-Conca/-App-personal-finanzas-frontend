/**
 * El dinero viaja siempre como ENTERO en céntimos (S/ 12.50 = 1250).
 * Estas funciones solo convierten para mostrar o para leer lo que escribe el usuario.
 */
const formatter = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

export function formatSoles(cents: number): string {
  if (!Number.isInteger(cents)) throw new Error('El monto debe ser un entero en céntimos')
  return formatter.format(cents / 100)
}

/** "12.50" o "12,5" → 1250. Devuelve null si no es un monto válido (máx. 2 decimales). */
export function parseSolesToCents(input: string): number | null {
  const text = input.trim().replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null
  const [whole = '0', frac = ''] = text.split('.')
  return Number(whole) * 100 + Number(frac.padEnd(2, '0'))
}

/** Techo "redondo" para el eje Y (en soles): 1, 2, 2.5, 5 × 10^n. */
export function niceMaxSoles(maxCents: number): number {
  const soles = Math.max(maxCents, 0) / 100
  if (soles <= 0) return 100
  const pow = 10 ** Math.floor(Math.log10(soles))
  for (const step of [1, 2, 2.5, 5, 10]) {
    if (soles <= step * pow) return step * pow
  }
  return 10 * pow
}

export interface Point {
  x: number
  y: number
}

/** Convierte valores en puntos dentro de un área (el eje Y va de 0 a `maxCents`). */
export function toPoints(values: number[], maxCents: number, width: number, height: number): Point[] {
  const n = values.length
  return values.map((v, i) => ({
    x: n === 1 ? width / 2 : (i / (n - 1)) * width,
    y: height - (maxCents === 0 ? 0 : (Math.max(v, 0) / maxCents) * height),
  }))
}

/** Mes más cercano al puntero (índice), para el tooltip. */
export function nearestIndex(pointerX: number, count: number, width: number): number {
  if (count <= 1) return 0
  return Math.min(count - 1, Math.max(0, Math.round((pointerX / width) * (count - 1))))
}

/** Qué etiquetas del eje X mostrar para que no se amontonen (siempre la primera y la última). */
export function visibleTickIndexes(count: number, maxLabels: number): number[] {
  if (count <= maxLabels) return Array.from({ length: count }, (_, i) => i)
  const step = Math.ceil((count - 1) / (maxLabels - 1))
  const idx: number[] = []
  for (let i = 0; i < count - 1; i += step) idx.push(i)
  idx.push(count - 1)
  // si la penúltima queda pegada a la última, se quita
  if (idx.length > 2 && count - 1 - idx[idx.length - 2]! < step / 2) idx.splice(idx.length - 2, 1)
  return idx
}

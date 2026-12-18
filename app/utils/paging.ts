/**
 * Cuántos elementos mostrar al inicio: una página, pero siempre incluyendo el elemento
 * que importa (por ejemplo, el próximo mes por confirmar) y un poco de lo que sigue.
 */
export function initialVisible(total: number, pageSize: number, focusIndex: number | null = null): number {
  const base = Math.max(1, pageSize)
  const needed = focusIndex !== null && focusIndex >= 0 ? focusIndex + Math.ceil(base / 2) : 0
  return Math.min(total, Math.max(base, needed))
}

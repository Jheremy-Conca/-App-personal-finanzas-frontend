export const MAX_CATEGORY_NAME = 40

/** Limpia el nombre (espacios de sobra) y devuelve un mensaje si no sirve. */
export function checkCategoryName(raw: string): { name: string; error: string | null } {
  const name = raw.trim().replace(/\s+/g, ' ')
  if (!name) return { name, error: 'Escribe un nombre para la categoría' }
  if (name.length > MAX_CATEGORY_NAME) return { name, error: `El nombre puede tener hasta ${MAX_CATEGORY_NAME} caracteres` }
  return { name, error: null }
}

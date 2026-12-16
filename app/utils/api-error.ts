export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

const FALLBACK: Record<number, string> = {
  0: 'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.',
  401: 'Tu sesión terminó. Inicia sesión de nuevo.',
  403: 'No tienes permiso para hacer esto.',
  404: 'No se encontró lo que buscas.',
  429: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
}

/** Saca un mensaje legible del cuerpo de error de la API (string, lista de strings o genérico). */
export function messageFromError(status: number, body: unknown): string {
  if (body && typeof body === 'object' && 'message' in body) {
    const m = (body as { message: unknown }).message
    if (typeof m === 'string' && m) return m
    if (Array.isArray(m) && m.length > 0) return m.map(String).join('. ')
  }
  return FALLBACK[status] ?? 'Algo salió mal. Inténtalo de nuevo.'
}

interface SdkResult<T> {
  data?: T
  error?: unknown
  response?: { ok: boolean; status: number }
}

/** Convierte el resultado del cliente generado en datos, o lanza un ApiError con mensaje claro. */
export async function call<T>(request: PromiseLike<SdkResult<T>>): Promise<T> {
  let result: SdkResult<T>
  try {
    result = await request
  } catch {
    throw new ApiError(0, messageFromError(0, null))
  }
  const status = result.response?.status ?? 0
  if (!result.response?.ok) throw new ApiError(status, messageFromError(status, result.error))
  return result.data as T
}

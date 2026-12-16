import { describe, expect, it } from 'vitest'
import { ApiError, call, messageFromError } from '../app/utils/api-error'

describe('messageFromError', () => {
  it('usa el mensaje de la API', () => expect(messageFromError(409, { message: 'Saldo insuficiente en "X"' })).toBe('Saldo insuficiente en "X"'))
  it('une los errores de validación', () => expect(messageFromError(400, { message: ['a', 'b'] })).toBe('a. b'))
  it('mensajes claros por defecto', () => {
    expect(messageFromError(0, null)).toMatch(/conectar/)
    expect(messageFromError(429, {})).toMatch(/Demasiados intentos/)
    expect(messageFromError(500, null)).toMatch(/Algo salió mal/)
  })
})

describe('call', () => {
  const ok = (data: unknown) => Promise.resolve({ data, response: { ok: true, status: 200 } })
  it('devuelve los datos', async () => expect(await call(ok({ a: 1 }))).toEqual({ a: 1 }))
  it('lanza ApiError con estado y mensaje', async () => {
    const bad = Promise.resolve({ error: { message: 'No' }, response: { ok: false, status: 409 } })
    await expect(call(bad)).rejects.toMatchObject({ status: 409, message: 'No' })
  })
  it('si no hay red, ApiError con estado 0', async () => {
    await expect(call(Promise.reject(new Error('fetch failed')))).rejects.toBeInstanceOf(ApiError)
    await expect(call(Promise.reject(new Error('fetch failed')))).rejects.toMatchObject({ status: 0 })
  })
})

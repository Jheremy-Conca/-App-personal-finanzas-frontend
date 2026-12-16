import { describe, expect, it } from 'vitest'
import { formatSoles, parseSolesToCents } from '../app/utils/money'

describe('parseSolesToCents', () => {
  it('convierte sin errores de decimales', () => {
    expect(parseSolesToCents('12.50')).toBe(1250)
    expect(parseSolesToCents('12,5')).toBe(1250)
    expect(parseSolesToCents('0.30')).toBe(30)
    expect(parseSolesToCents('1430')).toBe(143000)
  })
  it('rechaza montos inválidos', () => {
    for (const bad of ['', 'abc', '-5', '1.234', '1.2.3']) expect(parseSolesToCents(bad)).toBeNull()
  })
})

describe('formatSoles', () => {
  it('muestra soles', () => {
    expect(formatSoles(143000).replace(/\s/g, ' ')).toBe('S/ 1,430.00')
  })
  it('exige enteros', () => {
    expect(() => formatSoles(10.5)).toThrow()
  })
})

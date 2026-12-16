import { describe, expect, it } from 'vitest'
import { paydayBalance } from '../app/utils/payday'

const lines = [
  { id: 'a', source: 'SALARY' as const, amountCents: 26_300 },
  { id: 'b', source: 'SALARY' as const, amountCents: 116_700 },
]

describe('paydayBalance', () => {
  it('cuadra justo', () => {
    expect(paydayBalance(143_000, 0, lines)).toEqual({ allocatedCents: 143_000, shortfallCents: 0, surplusCents: 0, ok: true })
  })
  it('sobra', () => {
    expect(paydayBalance(150_000, 0, lines)).toMatchObject({ surplusCents: 7000, shortfallCents: 0, ok: true })
  })
  it('falta', () => {
    expect(paydayBalance(100_000, 0, lines)).toMatchObject({ shortfallCents: 43_000, ok: false })
  })
  it('la gratificación se cubre aparte: lo que sobra del sueldo no tapa su falta', () => {
    const all = [...lines, { id: 'g', source: 'GRATIFICATION' as const, amountCents: 81_700 }]
    expect(paydayBalance(200_000, 81_700, all)).toMatchObject({ ok: true, surplusCents: 57_000 })
    expect(paydayBalance(200_000, 0, all)).toMatchObject({ ok: false, shortfallCents: 81_700 })
  })
})

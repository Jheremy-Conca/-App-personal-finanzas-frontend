import { describe, expect, it } from 'vitest'
import { nearestIndex, niceMaxSoles, toPoints, visibleTickIndexes } from '../app/utils/chart'

describe('niceMaxSoles', () => {
  it('redondea hacia arriba a números limpios', () => {
    expect(niceMaxSoles(0)).toBe(100)
    expect(niceMaxSoles(152_000)).toBe(2000) // 1,520 → 2,000
    expect(niceMaxSoles(242_000)).toBe(2500)
    expect(niceMaxSoles(320_000)).toBe(5000)
    expect(niceMaxSoles(1_000_000)).toBe(10_000)
    expect(niceMaxSoles(4_000_000)).toBe(50_000)
  })
})

describe('toPoints', () => {
  it('0 queda abajo, el máximo arriba; reparte en X', () => {
    const p = toPoints([0, 50, 100], 100, 200, 100)
    expect(p).toEqual([{ x: 0, y: 100 }, { x: 100, y: 50 }, { x: 200, y: 0 }])
  })
  it('un solo dato queda al centro; saldos negativos no se salen del área', () => {
    expect(toPoints([10], 10, 200, 100)[0]!.x).toBe(100)
    expect(toPoints([-5], 10, 200, 100)[0]!.y).toBe(100)
  })
})

describe('nearestIndex / visibleTickIndexes', () => {
  it('el puntero elige el mes más cercano', () => {
    expect(nearestIndex(0, 5, 200)).toBe(0)
    expect(nearestIndex(200, 5, 200)).toBe(4)
    expect(nearestIndex(101, 5, 200)).toBe(2)
    expect(nearestIndex(999, 5, 200)).toBe(4)
  })
  it('muestra pocas etiquetas, siempre la primera y la última', () => {
    expect(visibleTickIndexes(4, 6)).toEqual([0, 1, 2, 3])
    const idx = visibleTickIndexes(13, 5)
    expect(idx[0]).toBe(0)
    expect(idx.at(-1)).toBe(12)
    expect(idx.length).toBeLessThanOrEqual(5)
  })
})

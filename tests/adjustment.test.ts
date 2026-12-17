import { describe, expect, it } from 'vitest'
import { adjustmentNote, planAdjustment } from '../app/utils/adjustment'

describe('planAdjustment', () => {
  it('si el saldo real es mayor, suma al fondo', () => {
    expect(planAdjustment(110_000, 115_050)).toEqual({ diffCents: 5050, side: 'to', amountCents: 5050 })
  })
  it('si es menor, resta del fondo', () => {
    expect(planAdjustment(110_000, 100_000)).toEqual({ diffCents: -10_000, side: 'from', amountCents: 10_000 })
  })
  it('si es igual, no hay nada que ajustar', () => {
    expect(planAdjustment(500, 500)).toEqual({ diffCents: 0, side: null, amountCents: 0 })
  })
})

describe('adjustmentNote', () => {
  it('antepone el motivo y limpia espacios', () => {
    expect(adjustmentNote('  lo conté   mal ')).toBe('Corrección de saldo: lo conté mal')
  })
  it('exige motivo y lo limita', () => {
    expect(adjustmentNote('   ')).toBeNull()
    expect(adjustmentNote('x'.repeat(251))).toBeNull()
  })
})

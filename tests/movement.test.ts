import { describe, expect, it } from 'vitest'
import { editableFields, movementEffect, movementTitle } from '../app/utils/movement'

const base = { fromFund: null, toFund: null, category: null, note: null }

describe('movementTitle', () => {
  it('describe cada tipo', () => {
    expect(movementTitle({ ...base, type: 'EXPENSE', category: { name: 'Comida' }, fromFund: { name: 'Disponible' } })).toBe('Comida')
    expect(movementTitle({ ...base, type: 'TRANSFER', fromFund: { name: 'Disponible' }, toFund: { name: 'Emergencia' } })).toBe('Disponible → Emergencia')
    expect(movementTitle({ ...base, type: 'LOAN_PAYMENT' })).toBe('Pago del préstamo')
    expect(movementTitle({ ...base, type: 'ADJUSTMENT', fromFund: { name: 'Dota 2' } })).toBe('Ajuste en Dota 2')
  })
})

describe('movementEffect', () => {
  it('entra, sale o solo se mueve', () => {
    expect(movementEffect({ type: 'INCOME', toFund: { name: 'x' } })).toBe('in')
    expect(movementEffect({ type: 'EXPENSE', toFund: null })).toBe('out')
    expect(movementEffect({ type: 'LOAN_PAYMENT', toFund: null })).toBe('out')
    expect(movementEffect({ type: 'TRANSFER', toFund: { name: 'x' } })).toBe('neutral')
    expect(movementEffect({ type: 'ADJUSTMENT', toFund: { name: 'x' } })).toBe('in')
    expect(movementEffect({ type: 'ADJUSTMENT', toFund: null })).toBe('out')
  })
})

describe('editableFields', () => {
  it('solo muestra lo que cada tipo admite', () => {
    expect(editableFields('EXPENSE', false)).toEqual({ category: true, from: true, to: false })
    expect(editableFields('TRANSFER', true)).toEqual({ category: false, from: true, to: true })
    expect(editableFields('INCOME', true)).toEqual({ category: false, from: false, to: true })
    expect(editableFields('ADJUSTMENT', false)).toEqual({ category: false, from: true, to: false })
  })
})

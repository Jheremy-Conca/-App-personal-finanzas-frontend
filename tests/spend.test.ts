import { describe, expect, it } from 'vitest'
import { incomeFund, pickSourceFund, sortCategories, spendableFunds } from '../app/utils/spend'

const funds = [
  { id: 'e', name: 'Emergencia', kind: 'SAVINGS', balanceCents: 110000 },
  { id: 'd', name: 'Disponible', kind: 'AVAILABLE', balanceCents: 10000 },
  { id: 'p', name: 'Gastos personales', kind: 'PERSONAL', balanceCents: 5000 },
]

describe('spendableFunds', () => {
  it('solo Gastos personales y Disponible, en ese orden (nunca los ahorros)', () => {
    expect(spendableFunds(funds).map((f) => f.id)).toEqual(['p', 'd'])
  })
})

describe('pickSourceFund', () => {
  const c = spendableFunds(funds)
  it('usa Gastos personales si alcanza', () => expect(pickSourceFund(c, 4000)?.id).toBe('p'))
  it('pasa a Disponible si personales no alcanza', () => expect(pickSourceFund(c, 8000)?.id).toBe('d'))
  it('si ninguno alcanza, el de más saldo', () => expect(pickSourceFund(c, 99999)?.id).toBe('d'))
  it('sin monto, el primero', () => expect(pickSourceFund(c, null)?.id).toBe('p'))
  it('sin fondos no hay origen', () => expect(pickSourceFund([], 100)).toBeUndefined())
})

describe('sortCategories', () => {
  const cats = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
  it('pone la última usada primero y conserva el orden del resto', () => {
    expect(sortCategories(cats, 'c').map((x) => x.id)).toEqual(['c', 'a', 'b'])
  })
  it('sin última usada no cambia nada', () => expect(sortCategories(cats, null)).toEqual(cats))
})

describe('Hormiga primero', () => {
  const cats = [{ id: 'a', name: 'Comida' }, { id: 'h', name: 'Hormiga' }, { id: 'c', name: 'Ocio' }]
  it('Hormiga va primera y luego la última usada', () => {
    expect(sortCategories(cats, 'c').map((x) => x.id)).toEqual(['h', 'c', 'a'])
  })
  it('sin Hormiga el orden de siempre', () => {
    expect(sortCategories(cats.filter((x) => x.id !== 'h'), 'c').map((x) => x.id)).toEqual(['c', 'a'])
  })
})

describe('incomeFund', () => {
  it('el ingreso entra a Disponible', () => expect(incomeFund(funds)?.id).toBe('d'))
  it('sin Disponible no hay destino', () => expect(incomeFund(funds.filter((f) => f.kind !== 'AVAILABLE'))).toBeUndefined())
})

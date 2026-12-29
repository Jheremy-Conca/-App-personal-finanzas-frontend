import { describe, expect, it } from 'vitest'
import { checkLend, checkLoanEdit, checkPersonName, checkReceived, isValidDate } from '../app/utils/receivable'

describe('checkPersonName', () => {
  it('limpia espacios', () => expect(checkPersonName('  Ana   María ').name).toBe('Ana María'))
  it('vacío es error', () => expect(checkPersonName('   ').error).toMatch(/nombre/))
  it('muy largo es error', () => expect(checkPersonName('a'.repeat(61)).error).toMatch(/60/))
})

describe('isValidDate', () => {
  it('acepta fechas reales', () => expect(isValidDate('2026-12-20')).toBe(true))
  it('rechaza 31 de febrero y basura', () => {
    expect(isValidDate('2026-02-31')).toBe(false)
    expect(isValidDate('')).toBe(false)
    expect(isValidDate('20/12/2026')).toBe(false)
  })
})

describe('checkLend', () => {
  const ok = { name: ' Carlos ', amount: '50', date: '2026-12-20', note: ' almuerzo ' }
  it('arma el valor en céntimos y limpia', () => {
    expect(checkLend(ok).value).toEqual({ personName: 'Carlos', amountCents: 5000, lentOn: '2026-12-20', note: 'almuerzo' })
  })
  it('pide nombre, monto y fecha', () => {
    expect(checkLend({ ...ok, name: '' }).error).toMatch(/nombre/)
    expect(checkLend({ ...ok, amount: '0' }).error).toMatch(/monto/)
    expect(checkLend({ ...ok, amount: 'abc' }).error).toMatch(/monto/)
    expect(checkLend({ ...ok, date: '' }).error).toMatch(/fecha/)
  })
})

describe('checkReceived', () => {
  const form = { amount: '20', date: '2026-12-25', note: '' }
  it('acepta hasta lo que falta', () => {
    expect(checkReceived(form, 2000).value).toEqual({ amountCents: 2000, paidOn: '2026-12-25', note: '' })
  })
  it('no deja pasarse', () => expect(checkReceived({ ...form, amount: '20.01' }, 2000).error).toMatch(/mayor/))
  it('monto inválido', () => expect(checkReceived({ ...form, amount: '' }, 2000).error).toMatch(/monto/))
})

describe('checkLoanEdit', () => {
  const current = { debtCents: 280000, name: 'Préstamo', startedOn: '2026-12-16' }
  const same = { debt: '2800.00', name: 'Préstamo', startedOn: '2026-12-16' }
  it('sin cambios avisa', () => expect(checkLoanEdit(same, current).error).toBe('No cambiaste nada'))
  it('manda solo lo que cambió', () => {
    expect(checkLoanEdit({ ...same, debt: '3000' }, current).value).toEqual({ currentDebtCents: 300000 })
    expect(checkLoanEdit({ ...same, name: ' Banco ' }, current).value).toEqual({ name: 'Banco' })
  })
  it('deuda 0 es válida (la API decide)', () => expect(checkLoanEdit({ ...same, debt: '0' }, current).value).toEqual({ currentDebtCents: 0 }))
  it('valida campos', () => {
    expect(checkLoanEdit({ ...same, debt: 'x' }, current).error).toMatch(/deuda/)
    expect(checkLoanEdit({ ...same, name: ' ' }, current).error).toMatch(/nombre/)
    expect(checkLoanEdit({ ...same, startedOn: '' }, current).error).toMatch(/fecha/)
  })
})

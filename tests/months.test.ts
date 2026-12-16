import { describe, expect, it } from 'vitest'
import { currentMonthInLima, monthBounds, shiftMonth, shortMonth } from '../app/utils/months'

describe('months', () => {
  it('suma y resta meses cruzando años', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2027-01', -1)).toBe('2026-12')
    expect(shiftMonth('2027-03', -11)).toBe('2026-04')
    expect(shiftMonth('2027-03', 0)).toBe('2027-03')
  })
  it('límites del mes, incluido febrero bisiesto', () => {
    expect(monthBounds('2027-02')).toEqual(['2027-02-01', '2027-02-28'])
    expect(monthBounds('2028-02')).toEqual(['2028-02-01', '2028-02-29'])
    expect(monthBounds('2026-12')).toEqual(['2026-12-01', '2026-12-31'])
  })
  it('mes actual usa la hora de Lima, no la de UTC', () => {
    // 1 ene 2027 02:00 UTC = 31 dic 2026 21:00 en Lima
    expect(currentMonthInLima(new Date('2027-01-01T02:00:00Z'))).toBe('2026-12')
  })
  it('abreviatura sin punto', () => {
    expect(shortMonth('2027-01')).toBe('ene')
    expect(shortMonth('2027-09').length).toBeLessThanOrEqual(4)
  })
})

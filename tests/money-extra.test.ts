import { describe, expect, it } from 'vitest'
import { centsToInput, formatDiff, parsePercentToBps, parseSolesToCents } from '../app/utils/money'
import { formatDate } from '../app/utils/format'

describe('parsePercentToBps', () => {
  it('convierte % mensual a puntos básicos', () => {
    expect(parsePercentToBps('1.5')).toBe(150)
    expect(parsePercentToBps('2,25 %')).toBe(225)
    expect(parsePercentToBps('0')).toBe(0)
    expect(parsePercentToBps('100')).toBe(10_000)
  })
  it('rechaza lo inválido', () => {
    for (const bad of ['', 'abc', '-1', '1.234', '101']) expect(parsePercentToBps(bad)).toBeNull()
  })
})

describe('formatDiff / centsToInput', () => {
  it('muestra signo', () => {
    expect(formatDiff(500)).toContain('+')
    expect(formatDiff(-500)).toContain('−')
    expect(formatDiff(0)).not.toMatch(/[+−]/)
  })
  it('ida y vuelta sin perder céntimos', () => {
    for (const c of [0, 5, 3300, 143_000, 12_345]) expect(parseSolesToCents(centsToInput(c))).toBe(c)
  })
})

describe('formatDate', () => {
  it('escribe la fecha en español', () => expect(formatDate('2026-12-16')).toMatch(/16 dic.* 2026/))
})

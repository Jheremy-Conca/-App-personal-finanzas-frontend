import { describe, expect, it } from 'vitest'
import { canRestore, parseBackupText } from '../app/utils/backup'

describe('parseBackupText', () => {
  it('resume un respaldo válido', () => {
    const { summary } = parseBackupText(JSON.stringify({ exportedAt: '2026-12-16T10:00:00Z', funds: [{}, {}], movements: [{}], goals: [], plans: [{}], categories: [{}, {}, {}] }))
    expect(summary.exportedAt).toBe('2026-12-16T10:00:00Z')
    expect(summary.counts.find((c) => c.label === 'Fondos')?.count).toBe(2)
    expect(summary.counts.find((c) => c.label === 'Categorías')?.count).toBe(3)
  })
  it('rechaza lo que no es JSON o no es un respaldo', () => {
    expect(() => parseBackupText('hola')).toThrow('JSON válido')
    expect(() => parseBackupText('[1,2]')).toThrow('respaldo')
    expect(() => parseBackupText('{"a":1}')).toThrow('respaldo')
  })
})

describe('canRestore', () => {
  it('exige escribir la palabra exacta', () => {
    expect(canRestore('RESTAURAR')).toBe(true)
    expect(canRestore(' RESTAURAR ')).toBe(true)
    expect(canRestore('restaurar')).toBe(false)
    expect(canRestore('')).toBe(false)
  })
})

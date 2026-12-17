import { describe, expect, it } from 'vitest'
import { initialVisible } from '../app/utils/paging'

describe('initialVisible', () => {
  it('muestra una página', () => {
    expect(initialVisible(12, 6)).toBe(6)
  })
  it('no pasa del total', () => {
    expect(initialVisible(4, 6)).toBe(4)
    expect(initialVisible(0, 6)).toBe(0)
  })
  it('incluye el elemento que importa y algo más', () => {
    expect(initialVisible(12, 6, 8)).toBe(11)
    expect(initialVisible(12, 6, 11)).toBe(12)
  })
  it('si no hay elemento que importa, ignora el foco', () => {
    expect(initialVisible(12, 6, -1)).toBe(6)
    expect(initialVisible(12, 6, null)).toBe(6)
  })
})

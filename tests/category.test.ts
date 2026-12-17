import { describe, expect, it } from 'vitest'
import { checkCategoryName } from '../app/utils/category'

describe('checkCategoryName', () => {
  it('limpia espacios', () => {
    expect(checkCategoryName('  Mis   mascotas ')).toEqual({ name: 'Mis mascotas', error: null })
  })
  it('rechaza vacío', () => {
    expect(checkCategoryName('   ').error).toMatch(/Escribe un nombre/)
  })
  it('rechaza más de 40 caracteres', () => {
    expect(checkCategoryName('x'.repeat(41)).error).toMatch(/40/)
    expect(checkCategoryName('x'.repeat(40)).error).toBeNull()
  })
})

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import QuickExpenseSheet from '../app/components/QuickExpenseSheet.vue'

const funds = [
  { id: 'p', name: 'Gastos personales', kind: 'PERSONAL', balanceCents: 5000 },
  { id: 'd', name: 'Disponible', kind: 'AVAILABLE', balanceCents: 10000 },
]
const categories = [
  { id: 'c1', name: 'Comida' },
  { id: 'c2', name: 'Transporte' },
]
const mountSheet = (extra = {}) =>
  mount(QuickExpenseSheet, { props: { categories, funds, lastCategoryId: null, saving: false, errorMessage: null, ...extra } })

describe('QuickExpenseSheet', () => {
  it('emite monto en céntimos enteros, categoría y fondo', async () => {
    const w = mountSheet()
    await w.get('#amount').setValue('12,50')
    await w.findAll('button[aria-pressed]')[1]!.trigger('click')
    await w.get('#note').setValue('  taxi  ')
    await w.get('form').trigger('submit')
    expect(w.emitted('submit')![0]![0]).toEqual({ amountCents: 1250, categoryId: 'c2', fundId: 'p', note: 'taxi' })
  })

  it('si Gastos personales no alcanza, elige Disponible', async () => {
    const w = mountSheet()
    await w.get('#amount').setValue('80')
    await w.findAll('button[aria-pressed]')[0]!.trigger('click')
    await w.get('form').trigger('submit')
    expect((w.emitted('submit')![0]![0] as { fundId: string }).fundId).toBe('d')
  })

  it('el selector "Sale de" muestra el fondo elegido y se puede cambiar', async () => {
    const w = mountSheet()
    const select = w.get('#source')
    expect((select.element as HTMLSelectElement).value).toBe('p')
    await w.get('#amount').setValue('80') // personales no alcanza → Disponible
    expect((select.element as HTMLSelectElement).value).toBe('d')
    await select.setValue('p')
    await w.findAll('button[aria-pressed]')[0]!.trigger('click')
    await w.get('form').trigger('submit')
    expect((w.emitted('submit')![0]![0] as { fundId: string }).fundId).toBe('p')
  })

  it('pide un monto válido y una categoría antes de guardar', async () => {
    const w = mountSheet()
    await w.get('form').trigger('submit')
    expect(w.text()).toContain('monto válido')
    await w.get('#amount').setValue('5')
    await w.get('form').trigger('submit')
    expect(w.text()).toContain('Elige una categoría')
    expect(w.emitted('submit')).toBeUndefined()
  })

  it('rechaza montos con más de 2 decimales o negativos', async () => {
    const w = mountSheet()
    await w.findAll('button[aria-pressed]')[0]!.trigger('click')
    for (const bad of ['1.234', '-5', 'abc', '0']) {
      await w.get('#amount').setValue(bad)
      await w.get('form').trigger('submit')
    }
    expect(w.emitted('submit')).toBeUndefined()
  })

  it('pone primero la última categoría usada y muestra el error de la API', () => {
    const w = mountSheet({ lastCategoryId: 'c2', errorMessage: 'Saldo insuficiente en "Disponible"' })
    expect(w.findAll('button[aria-pressed]')[0]!.text()).toBe('Transporte')
    expect(w.get('[role="alert"]').text()).toContain('Saldo insuficiente')
  })

  it('bloquea el botón mientras guarda', () => {
    const w = mountSheet({ saving: true })
    expect(w.get('button[type="submit"]').attributes('disabled')).toBeDefined()
  })
})

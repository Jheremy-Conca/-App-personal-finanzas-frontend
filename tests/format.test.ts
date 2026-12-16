import { describe, expect, it } from 'vitest'
import { formatMonth, todayInLima } from '../app/utils/format'

describe('formatMonth', () => {
  it('escribe el mes en español', () => {
    expect(formatMonth('2027-01')).toBe('enero de 2027')
    expect(formatMonth('2027-09')).toBe('setiembre de 2027')
  })
})

describe('todayInLima', () => {
  it('usa el día de Lima, no el de UTC', () => {
    expect(todayInLima(new Date('2027-03-10T02:30:00Z'))).toBe('2027-03-09') // 9:30 pm del 9 en Lima
  })
})

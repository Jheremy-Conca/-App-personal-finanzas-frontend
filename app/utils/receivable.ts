import { parseSolesToCents } from './money'

export const MAX_PERSON_NAME = 60
export const MAX_NOTE = 300

/** Limpia el nombre (espacios de sobra) y devuelve un mensaje si no sirve. */
export function checkPersonName(raw: string): { name: string; error: string | null } {
  const name = raw.trim().replace(/\s+/g, ' ')
  if (!name) return { name, error: 'Escribe el nombre de la persona' }
  if (name.length > MAX_PERSON_NAME) return { name, error: `El nombre puede tener hasta ${MAX_PERSON_NAME} letras` }
  return { name, error: null }
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function isValidDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false
  const d = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value
}

export interface LendInput {
  personName: string
  amountCents: number
  lentOn: string
  note: string
}

/** Valida el formulario de "a quién le presté". */
export function checkLend(form: { name: string; amount: string; date: string; note: string }): { value: LendInput | null; error: string | null } {
  const { name, error } = checkPersonName(form.name)
  if (error) return { value: null, error }
  const amountCents = parseSolesToCents(form.amount)
  if (amountCents === null || amountCents <= 0) return { value: null, error: 'Escribe un monto válido, por ejemplo 50.00' }
  if (!isValidDate(form.date)) return { value: null, error: 'Elige la fecha en que prestaste' }
  const note = form.note.trim()
  if (note.length > MAX_NOTE) return { value: null, error: `La nota puede tener hasta ${MAX_NOTE} caracteres` }
  return { value: { personName: name, amountCents, lentOn: form.date, note }, error: null }
}

/** Valida un pago recibido: no puede pasar de lo que falta cobrar. */
export function checkReceived(form: { amount: string; date: string; note: string }, pendingCents: number): { value: { amountCents: number; paidOn: string; note: string } | null; error: string | null } {
  const amountCents = parseSolesToCents(form.amount)
  if (amountCents === null || amountCents <= 0) return { value: null, error: 'Escribe un monto válido, por ejemplo 20.00' }
  if (amountCents > pendingCents) return { value: null, error: 'Ese monto es mayor a lo que te falta cobrar' }
  if (!isValidDate(form.date)) return { value: null, error: 'Elige la fecha del pago' }
  const note = form.note.trim()
  if (note.length > MAX_NOTE) return { value: null, error: `La nota puede tener hasta ${MAX_NOTE} caracteres` }
  return { value: { amountCents, paidOn: form.date, note }, error: null }
}

export interface LoanEdit {
  name?: string
  startedOn?: string
  currentDebtCents?: number
}

/** Corregir el préstamo: devuelve solo lo que cambió. */
export function checkLoanEdit(
  form: { debt: string; name: string; startedOn: string },
  current: { debtCents: number; name: string; startedOn: string },
): { value: LoanEdit | null; error: string | null } {
  const debtCents = parseSolesToCents(form.debt)
  if (debtCents === null) return { value: null, error: 'Escribe la deuda actual, por ejemplo 3000.00' }
  const name = form.name.trim().replace(/\s+/g, ' ')
  if (!name) return { value: null, error: 'Escribe un nombre para el préstamo' }
  if (name.length > MAX_PERSON_NAME) return { value: null, error: `El nombre puede tener hasta ${MAX_PERSON_NAME} letras` }
  if (!isValidDate(form.startedOn)) return { value: null, error: 'Elige la fecha de inicio' }
  const value: LoanEdit = {}
  if (debtCents !== current.debtCents) value.currentDebtCents = debtCents
  if (name !== current.name) value.name = name
  if (form.startedOn !== current.startedOn) value.startedOn = form.startedOn
  if (Object.keys(value).length === 0) return { value: null, error: 'No cambiaste nada' }
  return { value, error: null }
}

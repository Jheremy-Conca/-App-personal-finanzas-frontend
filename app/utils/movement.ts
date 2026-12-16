export type MovementType = 'OPENING' | 'INCOME' | 'EXPENSE' | 'TRANSFER' | 'LOAN_PAYMENT' | 'ADJUSTMENT'

export interface MovementLike {
  type: MovementType
  fromFund: { name: string } | null
  toFund: { name: string } | null
  category: { name: string } | null
  note: string | null
}

export const TYPE_LABEL: Record<MovementType, string> = {
  OPENING: 'Saldo inicial',
  INCOME: 'Ingreso',
  EXPENSE: 'Gasto',
  TRANSFER: 'Transferencia',
  LOAN_PAYMENT: 'Pago del préstamo',
  ADJUSTMENT: 'Ajuste',
}

/** Título corto de un movimiento para la lista. */
export function movementTitle(m: MovementLike): string {
  switch (m.type) {
    case 'EXPENSE':
      return m.category?.name ?? 'Gasto'
    case 'TRANSFER':
      return `${m.fromFund?.name ?? '?'} → ${m.toFund?.name ?? '?'}`
    case 'INCOME':
      return `Ingreso a ${m.toFund?.name ?? '?'}`
    case 'OPENING':
      return `Saldo inicial de ${m.toFund?.name ?? '?'}`
    case 'LOAN_PAYMENT':
      return 'Pago del préstamo'
    case 'ADJUSTMENT':
      return `Ajuste en ${(m.toFund ?? m.fromFund)?.name ?? '?'}`
  }
}

/** ¿Entra dinero ('in'), sale ('out') o solo se mueve entre fondos ('neutral')? */
export function movementEffect(m: Pick<MovementLike, 'type' | 'toFund'>): 'in' | 'out' | 'neutral' {
  switch (m.type) {
    case 'INCOME':
    case 'OPENING':
      return 'in'
    case 'EXPENSE':
    case 'LOAN_PAYMENT':
      return 'out'
    case 'TRANSFER':
      return 'neutral'
    case 'ADJUSTMENT':
      return m.toFund ? 'in' : 'out'
  }
}

/** Qué campos se pueden editar según el tipo (la API no permite cambiar el tipo). */
export function editableFields(type: MovementType, hasTo: boolean): { category: boolean; from: boolean; to: boolean } {
  switch (type) {
    case 'EXPENSE':
      return { category: true, from: true, to: false }
    case 'TRANSFER':
      return { category: false, from: true, to: true }
    case 'INCOME':
    case 'OPENING':
      return { category: false, from: false, to: true }
    case 'LOAN_PAYMENT':
      return { category: false, from: true, to: false }
    case 'ADJUSTMENT':
      return { category: false, from: !hasTo, to: hasTo }
  }
}

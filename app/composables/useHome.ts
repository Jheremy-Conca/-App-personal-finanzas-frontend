import { type CategoryDto, type FundDto, type SummaryDto, createMovement, getSummary, listCategories, listFunds } from '~/api'
import { call } from '~/utils/api-error'
import { todayInLima } from '~/utils/format'

/** Datos de la pantalla de inicio y la acción de anotar un gasto. */
export function useHome() {
  const summary = useState<SummaryDto | null>('home-summary', () => null)
  const funds = useState<FundDto[]>('home-funds', () => [])
  const categories = useState<CategoryDto[]>('home-categories', () => [])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const fetchSummary = () => call(getSummary())
  const fetchFunds = () => call(listFunds())
  const fetchCategories = () => call(listCategories())

  async function load(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const [s, f, c] = await Promise.all([fetchSummary(), fetchFunds(), fetchCategories()])
      summary.value = s
      funds.value = f
      categories.value = c
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }

  async function addExpense(input: { amountCents: number; categoryId: string; fundId: string; note: string }): Promise<void> {
    await call(
      createMovement({
        body: {
          type: 'EXPENSE',
          occurredOn: todayInLima(),
          amountCents: input.amountCents,
          fromFundId: input.fundId,
          categoryId: input.categoryId,
          ...(input.note ? { note: input.note } : {}),
        },
      }),
    )
    await load()
  }

  async function addIncome(input: { amountCents: number; fundId: string; note: string }): Promise<void> {
    await call(
      createMovement({
        body: {
          type: 'INCOME',
          occurredOn: todayInLima(),
          amountCents: input.amountCents,
          toFundId: input.fundId,
          ...(input.note ? { note: input.note } : {}),
        },
      }),
    )
    await load()
  }

  return { summary, funds, categories, loading, error, load, addExpense, addIncome }
}

/** Borra lo guardado del inicio: tras mover dinero (reparto, pago) o al salir, no se muestran números viejos. */
export function clearHomeCache(): void {
  useState('home-summary').value = null
  useState('home-funds').value = []
  useState('home-categories').value = []
}

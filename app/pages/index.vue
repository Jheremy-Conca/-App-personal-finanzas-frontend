<template>
  <div class="pb-24">
    <AppHeader :username="session?.username ?? ''" @logout="logout" />

    <main class="mt-4 flex flex-col gap-4 px-4">
      <!-- Cargando -->
      <template v-if="loading && !summary">
        <div v-for="n in 3" :key="n" class="h-32 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
        <p class="sr-only" role="status">Cargando tus datos…</p>
      </template>

      <!-- Error -->
      <StateMessage
        v-else-if="error && !summary"
        tone="error"
        title="No pudimos cargar tus datos"
        :detail="error"
        action-label="Reintentar"
        @action="load"
      />

      <template v-else-if="summary">
        <p v-if="error" class="rounded-xl bg-amber-50 p-3 text-amber-900 dark:bg-amber-950 dark:text-amber-100" role="alert">
          {{ error }}
        </p>

        <!-- Cuánto puedo gastar -->
        <section class="rounded-2xl bg-emerald-700 p-5 text-white dark:bg-emerald-500 dark:text-slate-950" aria-labelledby="gastar-title">
          <h2 id="gastar-title" class="text-base font-medium opacity-90">Puedes gastar este mes</h2>
          <p class="mt-1 text-4xl font-extrabold tabular-nums" data-testid="month-spendable">
            {{ formatSoles(summary.spendable.monthCents) }}
          </p>
          <p class="mt-3 text-lg font-semibold tabular-nums" data-testid="week-spendable">
            Esta semana: {{ formatSoles(summary.spendable.weekCents) }}
          </p>
          <p class="mt-1 text-sm opacity-90">
            {{ weeksText }} · Gastos personales {{ formatSoles(summary.spendable.personalCents) }} + Disponible
            {{ formatSoles(summary.spendable.availableCents) }}
          </p>
        </section>

        <!-- Próximo paso -->
        <section class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900" aria-labelledby="paso-title">
          <h2 id="paso-title" class="text-sm font-medium text-slate-600 dark:text-slate-300">Próximo paso</h2>
          <p v-if="summary.nextStep.kind === 'CONFIRM_PLAN' && summary.nextStep.month" class="mt-1 text-lg font-semibold">
            Cuando cobres, confirma el reparto de {{ formatMonth(summary.nextStep.month) }}
            <span v-if="summary.nextStep.expectedSalaryCents" class="block text-base font-normal text-slate-600 dark:text-slate-300">
              Sueldo esperado: {{ formatSoles(summary.nextStep.expectedSalaryCents) }}
            </span>
          </p>
          <NuxtLink
            v-if="summary.nextStep.kind === 'CONFIRM_PLAN' && summary.nextStep.month"
            :to="`/dia-de-pago?month=${summary.nextStep.month}`"
            class="mt-3 flex min-h-12 items-center justify-center rounded-xl border-2 border-emerald-700 font-semibold text-emerald-800 active:bg-emerald-50 dark:border-emerald-400 dark:text-emerald-300"
          >
            Ya cobré: hacer el reparto
          </NuxtLink>
          <p v-else class="mt-1 text-lg font-semibold">Todo al día. No hay repartos pendientes.</p>
        </section>

        <!-- Metas -->
        <section class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900" aria-labelledby="metas-title">
          <h2 id="metas-title" class="text-lg font-bold">Metas</h2>
          <p v-if="summary.goals.length === 0" class="mt-2 text-slate-600 dark:text-slate-300">
            Todavía no tienes metas con monto objetivo.
          </p>
          <ul v-else class="mt-3 flex flex-col gap-4">
            <li v-for="g in summary.goals" :key="g.fundId">
              <div class="flex items-baseline justify-between gap-2">
                <span class="font-semibold">{{ g.goalName }}</span>
                <span class="text-lg font-bold tabular-nums">{{ g.percent }}%</span>
              </div>
              <ProgressBar class="mt-1" :percent="g.percent" :label="`Avance de ${g.goalName}`" />
              <p class="mt-1 text-sm text-slate-600 tabular-nums dark:text-slate-300">
                {{ formatSoles(g.balanceCents) }} de {{ formatSoles(g.targetCents) }}
              </p>
            </li>
          </ul>
        </section>

        <!-- Deuda -->
        <section
          v-if="summary.loan"
          class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          aria-labelledby="deuda-title"
        >
          <h2 id="deuda-title" class="text-lg font-bold">Préstamo</h2>
          <p class="mt-1 text-3xl font-extrabold tabular-nums" data-testid="debt">
            {{ summary.loan.debtCents === 0 ? '¡Sin deuda!' : formatSoles(summary.loan.debtCents) }}
          </p>
          <p v-if="summary.loan.debtCents > 0" class="text-slate-600 dark:text-slate-300">te falta pagar</p>
          <ProgressBar class="mt-3" :percent="summary.loan.progressPercent" label="Avance de pago del préstamo" />
          <p v-if="summary.loan.estimatedPayoffMonth" class="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Lo terminas de pagar hacia {{ formatMonth(summary.loan.estimatedPayoffMonth) }}
          </p>
        </section>
      </template>
    </main>

    <!-- Botón principal: anotar gasto (alcanzable con el pulgar) -->
    <div
      v-if="summary"
      class="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 bg-gradient-to-t from-slate-50 via-slate-50 to-transparent px-4 pt-6 pb-3 dark:from-slate-950 dark:via-slate-950"
    >
      <div class="mx-auto flex max-w-md gap-2">
        <button
          type="button"
          class="min-h-16 flex-[3] rounded-2xl bg-emerald-700 text-xl font-bold text-white shadow-lg active:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950"
          @click="openQuickSheet"
        >
          + Anotar gasto
        </button>
        <button
          type="button"
          class="min-h-16 flex-[2] rounded-2xl border-2 border-emerald-700 bg-white text-lg font-bold text-emerald-800 shadow-lg active:bg-emerald-50 dark:border-emerald-400 dark:bg-slate-900 dark:text-emerald-300"
          @click="openIncomeSheet"
        >
          + Ingreso
        </button>
      </div>
    </div>

    <QuickExpenseSheet
      v-if="openSheet"
      :categories="categories"
      :funds="spendableFunds(funds)"
      :last-category-id="lastCategoryId"
      :saving="saving"
      :error-message="saveError"
      @close="closeSheet"
      @submit="saveExpense"
    />

    <AddIncomeSheet
      v-if="openIncome && incomeTarget"
      :fund-name="incomeTarget.name"
      :saving="saving"
      :error-message="saveError"
      @close="closeIncome"
      @submit="saveIncome"
    />

    <p
      v-if="toast"
      class="fixed inset-x-4 bottom-40 z-30 mx-auto max-w-md rounded-xl bg-slate-900 p-4 text-center font-medium text-white shadow-lg dark:bg-slate-100 dark:text-slate-900"
      role="status"
    >
      {{ toast }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ApiError } from '~/utils/api-error'
import type { ExpenseSubmit } from '~/components/QuickExpenseSheet.vue'
import type { IncomeSubmit } from '~/components/AddIncomeSheet.vue'
import { incomeFund } from '~/utils/spend'

useHead({ title: 'Inicio · Finanzas' })
const { session, signOut } = useSession()
const { summary, funds, categories, loading, error, load, addExpense, addIncome } = useHome()

const openSheet = ref(false)
const openIncome = ref(false)
const incomeTarget = computed(() => incomeFund(funds.value))
const saving = ref(false)
const saveError = ref<string | null>(null)
const toast = ref<string | null>(null)
const lastCategoryId = ref<string | null>(null)

const weeksText = computed(() => {
  const n = summary.value?.spendable.weeksLeft ?? 1
  return n === 1 ? 'Queda 1 semana del mes' : `Quedan ${n} semanas del mes`
})

onMounted(() => {
  lastCategoryId.value = localStorage.getItem('lastCategoryId')
  void load()
})

function openQuickSheet(): void {
  toast.value = null
  openSheet.value = true
}

function closeSheet(): void {
  openSheet.value = false
  saveError.value = null
}

function openIncomeSheet(): void {
  toast.value = null
  openIncome.value = true
}

function closeIncome(): void {
  openIncome.value = false
  saveError.value = null
}

async function saveIncome(input: IncomeSubmit): Promise<void> {
  if (!incomeTarget.value) return
  saving.value = true
  saveError.value = null
  try {
    await addIncome({ ...input, fundId: incomeTarget.value.id })
    openIncome.value = false
    showToast(`Ingreso guardado: ${formatSoles(input.amountCents)}`)
  } catch (e) {
    saveError.value = e instanceof ApiError ? e.message : 'No se pudo guardar. Inténtalo de nuevo.'
  } finally {
    saving.value = false
  }
}

async function saveExpense(input: ExpenseSubmit): Promise<void> {
  saving.value = true
  saveError.value = null
  try {
    await addExpense(input)
    localStorage.setItem('lastCategoryId', input.categoryId)
    lastCategoryId.value = input.categoryId
    const name = categories.value.find((c) => c.id === input.categoryId)?.name ?? 'gasto'
    openSheet.value = false
    showToast(`Guardado: ${formatSoles(input.amountCents)} en ${name}`)
  } catch (e) {
    saveError.value = e instanceof ApiError ? e.message : 'No se pudo guardar. Inténtalo de nuevo.'
  } finally {
    saving.value = false
  }
}

let toastTimer: ReturnType<typeof setTimeout> | undefined
function showToast(text: string): void {
  toast.value = text
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = null), 4000)
}

async function logout(): Promise<void> {
  await signOut()
  await navigateTo('/login')
}
</script>

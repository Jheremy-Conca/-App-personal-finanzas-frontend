<template>
  <div>
    <header class="px-4 pt-4">
      <h1 class="text-2xl font-bold">Préstamo</h1>
    </header>

    <DataState class="mt-4 px-4" :loading="loading" :error="error" :has-data="!!loan" @retry="load">
      <div v-if="loan" class="flex flex-col gap-4">
        <section class="rounded-2xl bg-emerald-700 p-5 text-white dark:bg-emerald-500 dark:text-slate-950" aria-labelledby="deuda-h">
          <h2 id="deuda-h" class="text-base font-medium opacity-90">{{ loan.debtCents === 0 ? 'Préstamo pagado' : 'Te falta pagar' }}</h2>
          <p class="mt-1 text-4xl font-extrabold tabular-nums" data-testid="loan-debt">
            {{ loan.debtCents === 0 ? '¡Sin deuda!' : formatSoles(loan.debtCents) }}
          </p>
          <p class="mt-2 text-sm opacity-90 tabular-nums">
            Pagaste {{ formatSoles(loan.paidCents) }} de {{ formatSoles(loan.principalCents) }}
          </p>
          <ProgressBar class="mt-3" :percent="loan.progressPercent" label="Avance de pago del préstamo" />
          <p v-if="loan.estimatedPayoffMonth" class="mt-3 font-semibold">
            Lo terminas de pagar hacia {{ formatMonth(loan.estimatedPayoffMonth) }}
          </p>
          <p v-else-if="loan.debtCents > 0" class="mt-3 text-sm opacity-90">Aún no hay pagos planeados para estimar el término.</p>
        </section>

        <button
          type="button"
          class="min-h-12 rounded-2xl border border-slate-300 font-semibold dark:border-slate-600"
          @click="openEdit"
        >
          Corregir préstamo
        </button>

        <button
          v-if="loan.debtCents > 0"
          type="button"
          class="min-h-14 rounded-2xl bg-emerald-700 text-lg font-bold text-white active:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950"
          @click="openPay"
        >
          Registrar un pago
        </button>

        <section class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900" aria-labelledby="pagos-h">
          <h2 id="pagos-h" class="text-lg font-bold">Pagos</h2>
          <p v-if="loan.payments.length === 0" class="mt-2 text-slate-600 dark:text-slate-300">
            Todavía no registraste pagos. Se anotan solos al confirmar tu reparto del día de pago.
          </p>
          <ul v-else class="mt-2 divide-y divide-slate-200 dark:divide-slate-800">
            <li v-for="p in loan.payments" :key="p.id" class="flex items-baseline justify-between gap-2 py-3">
              <span>{{ formatDate(p.occurredOn) }}</span>
              <span class="font-bold tabular-nums">{{ formatSoles(p.amountCents) }}</span>
            </li>
          </ul>
        </section>

        <section class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900" aria-labelledby="interes-h">
          <h2 id="interes-h" class="text-lg font-bold">Interés</h2>
          <p class="text-slate-600 dark:text-slate-300">
            Interés mensual actual: <strong>{{ loan.monthlyInterestBps / 100 }} %</strong>
            <span v-if="loan.monthlyInterestBps === 0">(sin interés)</span>
          </p>
          <form class="mt-3 flex items-end gap-2" novalidate @submit.prevent="saveInterest">
            <div class="grow">
              <label for="interest" class="block text-sm font-medium">Nuevo interés mensual (%)</label>
              <input
                id="interest"
                v-model="interestText"
                type="text"
                inputmode="decimal"
                placeholder="0"
                class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-lg dark:border-slate-600 dark:bg-slate-950"
              >
            </div>
            <button
              type="submit"
              :disabled="savingInterest"
              class="min-h-12 rounded-xl border-2 border-emerald-700 px-4 font-semibold text-emerald-800 disabled:opacity-60 dark:border-emerald-400 dark:text-emerald-300"
            >
              Guardar
            </button>
          </form>
          <p v-if="interestError" class="mt-2 font-medium text-red-700 dark:text-red-400" role="alert">{{ interestError }}</p>
        </section>
      </div>
    </DataState>

    <LoanPaymentSheet
      v-if="paying && loan"
      :funds="payFunds"
      :debt-cents="loan.debtCents"
      :saving="saving"
      :error-message="payError"
      @close="paying = false"
      @submit="pay"
    />
    <EditLoanSheet
      v-if="editing && loan"
      :loan="{ debtCents: loan.debtCents, name: loan.name, startedOn: loan.startedOn }"
      :saving="saving"
      :error-message="editError"
      @close="editing = false"
      @submit="saveEdit"
    />
    <p
      v-if="toast"
      class="fixed inset-x-4 bottom-24 z-30 mx-auto max-w-md rounded-xl bg-slate-900 p-4 text-center font-medium text-white shadow-lg dark:bg-slate-100 dark:text-slate-900"
      role="status"
    >
      {{ toast }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { createMovement, getLoan, listFunds, updateLoan, updateLoanInterest } from '~/api'
import { ApiError, call } from '~/utils/api-error'
import type { LoanEdit } from '~/utils/receivable'

useHead({ title: 'Préstamo · Finanzas' })
const { data: loan, loading, error, load } = useLoader(() => call(getLoan()))
onMounted(load)

const paying = ref(false)
const editing = ref(false)
const editError = ref<string | null>(null)
const saving = ref(false)
const payError = ref<string | null>(null)
const payFunds = ref<ReturnType<typeof spendableFunds>>([])
const toast = ref<string | null>(null)
const interestText = ref('')
const interestError = ref<string | null>(null)
const savingInterest = ref(false)

function flash(text: string): void {
  toast.value = text
  setTimeout(() => (toast.value = null), 4000)
}

function openEdit(): void {
  editError.value = null
  editing.value = true
}

async function saveEdit(input: LoanEdit): Promise<void> {
  saving.value = true
  editError.value = null
  try {
    await call(updateLoan({ body: input }))
    clearHomeCache()
    editing.value = false
    await load()
    flash('Préstamo corregido')
  } catch (e) {
    editError.value = e instanceof ApiError ? e.message : 'No se pudo guardar. Inténtalo de nuevo.'
  } finally {
    saving.value = false
  }
}

async function openPay(): Promise<void> {
  payError.value = null
  try {
    payFunds.value = spendableFunds(await call(listFunds()), 'AVAILABLE')
    paying.value = true
  } catch (e) {
    flash((e as Error).message)
  }
}

async function pay(input: { amountCents: number; fundId: string }): Promise<void> {
  saving.value = true
  payError.value = null
  try {
    await call(
      createMovement({
        body: { type: 'LOAN_PAYMENT', occurredOn: todayInLima(), amountCents: input.amountCents, fromFundId: input.fundId },
      }),
    )
    clearHomeCache()
    paying.value = false
    await load()
    flash(`Pago registrado: ${formatSoles(input.amountCents)}`)
  } catch (e) {
    payError.value = e instanceof ApiError ? e.message : 'No se pudo guardar. Inténtalo de nuevo.'
  } finally {
    saving.value = false
  }
}

async function saveInterest(): Promise<void> {
  interestError.value = null
  const bps = parsePercentToBps(interestText.value)
  if (bps === null) {
    interestError.value = 'Escribe un porcentaje válido (0 a 100, hasta 2 decimales)'
    return
  }
  savingInterest.value = true
  try {
    await call(updateLoanInterest({ body: { monthlyInterestBps: bps } }))
    clearHomeCache()
    interestText.value = ''
    await load()
    flash('Interés actualizado')
  } catch (e) {
    interestError.value = (e as Error).message
  } finally {
    savingInterest.value = false
  }
}
</script>

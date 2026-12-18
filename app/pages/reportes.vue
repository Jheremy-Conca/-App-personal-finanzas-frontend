<template>
  <div>
    <header class="px-4 pt-4">
      <h1 class="text-2xl font-bold">Reportes</h1>
    </header>

    <!-- Gastos por categoría -->
    <section class="mt-4 px-4" aria-labelledby="gastos-h">
      <h2 id="gastos-h" class="text-lg font-bold">Gastos por categoría</h2>
      <div class="mt-2 flex items-center justify-between gap-2">
        <button type="button" class="min-h-12 min-w-12 rounded-xl border border-slate-300 text-xl dark:border-slate-600" aria-label="Mes anterior" @click="month = shiftMonth(month, -1)">‹</button>
        <p class="text-lg font-semibold" data-testid="report-month">{{ formatMonthTitle(month) }}</p>
        <button type="button" class="min-h-12 min-w-12 rounded-xl border border-slate-300 text-xl disabled:opacity-40 dark:border-slate-600" aria-label="Mes siguiente" :disabled="month >= thisMonth" @click="month = shiftMonth(month, 1)">›</button>
      </div>

      <DataState class="mt-3" :loading="spendLoading" :error="spendError" :has-data="!!spending" @retry="loadSpending">
        <div v-if="spending" class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p v-if="spending.items.length === 0" class="text-slate-600 dark:text-slate-300">No anotaste gastos en este mes.</p>
          <template v-else>
            <p class="text-slate-600 dark:text-slate-300">Total gastado</p>
            <p class="text-3xl font-extrabold tabular-nums" data-testid="spend-total">{{ formatSoles(spending.totalCents) }}</p>
            <p v-if="ant" class="mt-3 rounded-xl bg-amber-50 p-3 text-amber-900 dark:bg-amber-950 dark:text-amber-100" data-testid="ant-total">
              Gastos hormiga: <strong class="tabular-nums">{{ formatSoles(ant.totalCents) }}</strong> ({{ ant.percent }} % de lo gastado)
            </p>
            <ul class="mt-4 flex flex-col gap-3" data-testid="spend-bars">
              <li v-for="c in spending.items" :key="c.categoryId">
                <div class="flex items-baseline justify-between gap-2">
                  <span class="font-medium">{{ c.name }}</span>
                  <span class="tabular-nums"><strong>{{ formatSoles(c.totalCents) }}</strong> <span class="text-sm text-slate-600 dark:text-slate-300">· {{ c.percent }} %</span></span>
                </div>
                <div class="mt-1 h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800" aria-hidden="true">
                  <div class="h-3 rounded-full bg-[#257de0] dark:bg-[#338ced]" :style="{ width: `${barWidth(c.totalCents)}%` }" />
                </div>
              </li>
            </ul>
          </template>
        </div>
      </DataState>
    </section>

    <!-- Evolución del ahorro -->
    <section class="mt-6 px-4" aria-labelledby="ahorro-h">
      <h2 id="ahorro-h" class="text-lg font-bold">Evolución del ahorro</h2>
      <p class="text-sm text-slate-600 dark:text-slate-300">Saldo total de tus fondos de ahorro al cierre de cada mes.</p>
      <div class="mt-2 flex gap-2" role="group" aria-label="Periodo">
        <button
          v-for="n in [6, 12, 24]"
          :key="n"
          type="button"
          :aria-pressed="span === n"
          class="min-h-12 flex-1 rounded-xl border text-base font-medium"
          :class="span === n ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-slate-950' : 'border-slate-300 dark:border-slate-600'"
          @click="span = n"
        >
          {{ n }} meses
        </button>
      </div>

      <DataState class="mt-3" :loading="savLoading" :error="savError" :has-data="!!savings" @retry="loadSavings">
        <div v-if="savings" class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <SavingsChart :months="savings.months" :totals="savings.totalCents" />
          <button type="button" class="mt-3 min-h-12 text-base font-medium underline" :aria-expanded="showTable" @click="showTable = !showTable">
            {{ showTable ? 'Ocultar tabla' : 'Ver como tabla' }}
          </button>
          <div v-if="showTable" class="mt-2 overflow-x-auto">
            <table class="w-full text-left text-sm tabular-nums" data-testid="savings-table">
              <caption class="sr-only">Saldo de ahorro por mes y por fondo</caption>
              <thead>
                <tr class="border-b border-slate-200 dark:border-slate-700">
                  <th scope="col" class="py-2 pr-3">Mes</th>
                  <th v-for="f in savings.funds" :key="f.fundId" scope="col" class="py-2 pr-3 text-right">{{ f.name }}</th>
                  <th scope="col" class="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(mo, i) in savings.months" :key="mo" class="border-b border-slate-100 dark:border-slate-800">
                  <th scope="row" class="py-2 pr-3 font-medium">{{ formatMonthTitle(mo) }}</th>
                  <td v-for="f in savings.funds" :key="f.fundId" class="py-2 pr-3 text-right">{{ formatSoles(f.balancesCents[i]!) }}</td>
                  <td class="py-2 text-right font-bold">{{ formatSoles(savings.totalCents[i]!) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </DataState>
    </section>
  </div>
</template>

<script setup lang="ts">
import { getSavingsEvolution, getSpendingByCategory } from '~/api'
import { call } from '~/utils/api-error'
import { formatMonthTitle } from '~/utils/format'
import { currentMonthInLima, monthBounds, shiftMonth } from '~/utils/months'
import { formatSoles } from '~/utils/money'
import { ANT_CATEGORY } from '~/utils/spend'

useHead({ title: 'Reportes · Finanzas' })

const thisMonth = currentMonthInLima()
const month = ref(thisMonth)
const span = ref(12)
const showTable = ref(false)

const spendingLoader = useLoader(() => {
  const [from, to] = monthBounds(month.value)
  return call(getSpendingByCategory({ query: { from, to } }))
})
const savingsLoader = useLoader(() =>
  call(getSavingsEvolution({ query: { from: shiftMonth(thisMonth, -(span.value - 1)), to: thisMonth } })),
)
const { data: spending, loading: spendLoading, error: spendError, load: loadSpending } = spendingLoader
const { data: savings, loading: savLoading, error: savError, load: loadSavings } = savingsLoader

const maxCategory = computed(() => Math.max(1, ...(spending.value?.items.map((i) => i.totalCents) ?? [1])))
const ant = computed(() => spending.value?.items.find((i) => i.name === ANT_CATEGORY) ?? null)
const barWidth = (cents: number): number => Math.max(2, Math.round((cents / maxCategory.value) * 100))

watch(month, loadSpending)
watch(span, loadSavings)
onMounted(() => {
  void loadSpending()
  void loadSavings()
})
</script>

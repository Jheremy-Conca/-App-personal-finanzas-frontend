<template>
  <div>
    <header class="px-4 pt-4">
      <NuxtLink to="/plan" class="inline-flex min-h-12 items-center font-medium underline">← Plan</NuxtLink>
      <h1 class="text-2xl font-bold">{{ formatMonthTitle(month) }}</h1>
    </header>

    <DataState class="mt-2 px-4" :loading="loading" :error="error" :has-data="!!plan" @retry="load">
      <div v-if="plan" class="flex flex-col gap-4">
        <section class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900" aria-labelledby="ing-h">
          <h2 id="ing-h" class="text-lg font-bold">Ingresos</h2>
          <dl class="mt-2 grid grid-cols-2 gap-y-1">
            <dt class="text-slate-600 dark:text-slate-300">Planeado</dt>
            <dd class="text-right font-semibold tabular-nums">{{ formatSoles(plan.income.plannedCents) }}</dd>
            <dt class="text-slate-600 dark:text-slate-300">Real</dt>
            <dd class="text-right font-semibold tabular-nums">
              {{ plan.income.realCents === null ? 'Aún no cobrado' : formatSoles(plan.income.realCents) }}
            </dd>
          </dl>
        </section>

        <section
          v-for="g in groups"
          :key="g.title"
          class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 class="text-lg font-bold">{{ g.title }}</h2>
          <table class="mt-2 w-full text-left">
            <caption class="sr-only">{{ g.title }}: planeado y real</caption>
            <thead>
              <tr class="text-sm text-slate-600 dark:text-slate-400">
                <th scope="col" class="py-1 font-medium">Concepto</th>
                <th scope="col" class="py-1 text-right font-medium">Plan</th>
                <th scope="col" class="py-1 text-right font-medium">Real</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-800">
              <tr v-for="l in g.lines" :key="l.id">
                <th scope="row" class="py-2 pr-2 font-medium">{{ l.label }}</th>
                <td class="py-2 text-right tabular-nums">{{ formatSoles(l.amountCents) }}</td>
                <td class="py-2 text-right tabular-nums" :class="diffClass(l)">
                  {{ l.realCents === null ? '—' : formatSoles(l.realCents) }}
                  <span v-if="l.realCents !== null && l.realCents !== l.amountCents" class="block text-xs">
                    {{ formatDiff(l.realCents - l.amountCents) }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <section
          v-if="plan.personalSpending.budgetCents > 0"
          class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          aria-labelledby="pers-h"
        >
          <h2 id="pers-h" class="text-lg font-bold">Gastos personales</h2>
          <p class="text-slate-600 tabular-nums dark:text-slate-300">
            Asignado {{ formatSoles(plan.personalSpending.budgetCents) }} · gastado {{ formatSoles(plan.personalSpending.spentCents) }}
          </p>
          <ProgressBar
            class="mt-2"
            :percent="Math.min(100, Math.floor((plan.personalSpending.spentCents * 100) / plan.personalSpending.budgetCents))"
            label="Cuánto del presupuesto personal ya gastaste"
          />
          <p class="mt-2 font-medium" :class="leftover < 0 ? 'text-red-700 dark:text-red-400' : ''">
            {{ leftover >= 0 ? `Te quedan ${formatSoles(leftover)}` : `Te pasaste por ${formatSoles(-leftover)}` }}
          </p>
        </section>

        <p v-if="plan.status === 'DRAFT'" class="font-medium" :class="plan.differenceCents < 0 ? 'text-red-700 dark:text-red-400' : ''">
          <template v-if="plan.differenceCents === 0">El reparto cuadra justo con el sueldo.</template>
          <template v-else-if="plan.differenceCents > 0">Sobran {{ formatSoles(plan.differenceCents) }} del sueldo.</template>
          <template v-else>Al reparto le faltan {{ formatSoles(-plan.differenceCents) }}.</template>
        </p>

        <NuxtLink
          v-if="plan.status === 'DRAFT'"
          :to="`/dia-de-pago?month=${month}`"
          class="flex min-h-14 items-center justify-center rounded-2xl bg-emerald-700 text-lg font-bold text-white active:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950"
        >
          Hacer el reparto de este mes
        </NuxtLink>
        <p v-else class="text-slate-600 dark:text-slate-300">Confirmado. Si corriges un movimiento, la columna "Real" se actualiza sola.</p>
      </div>
    </DataState>
  </div>
</template>

<script setup lang="ts">
import { type PlanLineDto, getPlan } from '~/api'
import { call } from '~/utils/api-error'

const route = useRoute()
const month = computed(() => String(route.params.month))
useHead(() => ({ title: `${formatMonth(month.value)} · Finanzas` }))
const { data: plan, loading, error, load } = useLoader(() => call(getPlan({ path: { month: month.value } })))
onMounted(load)

const groups = computed(() => {
  const lines = plan.value?.lines ?? []
  const by = (pred: (l: PlanLineDto) => boolean) => lines.filter(pred)
  return [
    { title: 'Gastos fijos', lines: by((l) => l.kind === 'FIXED_EXPENSE') },
    { title: 'Ahorro y fondos', lines: by((l) => l.kind === 'FUND_TRANSFER' && l.source === 'SALARY') },
    { title: 'Préstamo', lines: by((l) => l.kind === 'LOAN_PAYMENT') },
    { title: 'Gratificación', lines: by((l) => l.source === 'GRATIFICATION') },
  ].filter((g) => g.lines.length > 0)
})

const leftover = computed(() => (plan.value ? plan.value.personalSpending.budgetCents - plan.value.personalSpending.spentCents : 0))

function diffClass(l: PlanLineDto): string {
  if (l.realCents === null || l.realCents === l.amountCents) return ''
  // En gastos, pagar de más es malo; en ahorro, aportar de menos es malo.
  const worse = l.kind === 'FIXED_EXPENSE' || l.kind === 'LOAN_PAYMENT' ? l.realCents > l.amountCents : l.realCents < l.amountCents
  return worse ? 'text-red-700 dark:text-red-400' : 'text-emerald-800 dark:text-emerald-300'
}
</script>

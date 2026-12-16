<template>
  <div>
    <header class="px-4 pt-4">
      <h1 class="text-2xl font-bold">Fondos y metas</h1>
      <p class="text-slate-600 dark:text-slate-300">Tu dinero está repartido en fondos. Cada saldo sale de tus movimientos.</p>
    </header>

    <DataState class="mt-4 px-4" :loading="loading" :error="error" :has-data="!!funds" @retry="load">
      <div v-for="group in groups" :key="group.title" class="mb-6">
        <h2 class="mb-2 text-sm font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-400">{{ group.title }}</h2>
        <p v-if="group.note" class="mb-2 text-sm text-slate-600 dark:text-slate-300">{{ group.note }}</p>
        <ul class="flex flex-col gap-3">
          <li
            v-for="f in group.funds"
            :key="f.id"
            class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
          >
            <div class="flex items-baseline justify-between gap-2">
              <h3 class="text-lg font-bold">{{ f.name }}</h3>
              <p class="text-xl font-extrabold tabular-nums">{{ formatSoles(f.balanceCents) }}</p>
            </div>

            <ul v-if="f.goals.length > 0" class="mt-3 flex flex-col gap-4">
              <li v-for="g in f.goals" :key="g.id" :class="g.active || g.reached ? '' : 'opacity-80'">
                <div class="flex items-baseline justify-between gap-2">
                  <span class="font-semibold">{{ g.name }}</span>
                  <span class="font-bold tabular-nums">{{ g.percent }}%</span>
                </div>
                <ProgressBar class="mt-1" :percent="g.percent" :label="`Avance de ${g.name}`" />
                <p class="mt-1 text-sm text-slate-600 tabular-nums dark:text-slate-300">
                  Meta: {{ formatSoles(g.targetCents) }}
                  <template v-if="!g.reached && g.targetCents > f.balanceCents">
                    · te faltan {{ formatSoles(g.targetCents - f.balanceCents) }}
                  </template>
                </p>
                <p class="text-sm font-medium" :class="g.reached ? 'text-emerald-800 dark:text-emerald-300' : ''">
                  {{ goalEstimateText(g) }}
                </p>
              </li>
            </ul>
          </li>
        </ul>
      </div>
    </DataState>
  </div>
</template>

<script setup lang="ts">
import { type FundDto, listFunds } from '~/api'
import { call } from '~/utils/api-error'

useHead({ title: 'Metas · Finanzas' })
const { data: funds, loading, error, load } = useLoader(() => call(listFunds()))
onMounted(load)

const groups = computed(() => {
  const all = funds.value ?? []
  const pick = (kinds: FundDto['kind'][]) => all.filter((f) => kinds.includes(f.kind))
  return [
    { title: 'Para gastar', note: '', funds: pick(['AVAILABLE', 'PERSONAL']) },
    { title: 'Ahorro y metas', note: '', funds: pick(['SAVINGS']) },
    { title: 'CTS', note: 'Se registra aparte: no cuenta como dinero disponible.', funds: pick(['CTS']) },
  ].filter((g) => g.funds.length > 0)
})

function goalEstimateText(g: FundDto['goals'][number]): string {
  if (g.reached) return '¡Meta lograda!'
  if (g.estimatedMonth) return `Lo logras hacia ${formatMonth(g.estimatedMonth)}`
  return 'Sin fecha: el plan no alcanza para esta meta todavía'
}
</script>

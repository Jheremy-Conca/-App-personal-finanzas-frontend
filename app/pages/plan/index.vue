<template>
  <div>
    <header class="px-4 pt-4">
      <h1 class="text-2xl font-bold">Plan mensual</h1>
      <p class="text-slate-600 dark:text-slate-300">Lo que planeaste repartir cada mes y lo que realmente pasó.</p>
    </header>

    <DataState class="mt-4 px-4" :loading="loading" :error="error" :has-data="!!plans" @retry="load">
      <p v-if="plans && plans.length === 0" class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        Todavía no hay meses planeados.
      </p>
      <ul v-else class="flex flex-col gap-3">
        <li v-for="p in visible" :key="p.month">
          <NuxtLink
            :to="`/plan/${p.month}`"
            class="block rounded-2xl border bg-white p-4 active:bg-slate-100 dark:bg-slate-900 dark:active:bg-slate-800"
            :class="p.month === nextMonth ? 'border-emerald-700 dark:border-emerald-400' : 'border-slate-200 dark:border-slate-800'"
          >
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-lg font-bold">{{ formatMonthTitle(p.month) }}</h2>
              <span
                class="rounded-full px-3 py-1 text-sm font-semibold"
                :class="
                  p.status === 'CONFIRMED'
                    ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                    : 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                "
              >
                {{ p.status === 'CONFIRMED' ? 'Confirmado' : p.month === nextMonth ? 'Próximo' : 'Planeado' }}
              </span>
            </div>
            <p class="mt-1 text-slate-600 tabular-nums dark:text-slate-300">
              Sueldo {{ formatSoles(p.salaryCents) }}
              <template v-if="p.gratificationCents > 0"> + gratificación {{ formatSoles(p.gratificationCents) }}</template>
            </p>
          </NuxtLink>
        </li>
      </ul>
      <button
        v-if="remaining > 0"
        type="button"
        class="mt-3 min-h-14 w-full rounded-2xl border border-slate-300 text-base font-bold dark:border-slate-600"
        @click="more"
      >
        Ver más meses ({{ remaining }})
      </button>
    </DataState>
  </div>
</template>

<script setup lang="ts">
import { listPlans } from '~/api'
import { call } from '~/utils/api-error'

useHead({ title: 'Plan · Finanzas' })
const { data: plans, loading, error, load } = useLoader(() => call(listPlans()))
onMounted(load)
const nextMonth = computed(() => plans.value?.find((p) => p.status === 'DRAFT')?.month)
const nextIndex = computed(() => (plans.value ?? []).findIndex((p) => p.status === 'DRAFT'))
const { visible, remaining, more } = useShowMore(plans, 6, nextIndex)
</script>

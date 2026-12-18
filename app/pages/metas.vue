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

            <button
              type="button"
              class="mt-3 min-h-12 w-full rounded-xl border border-slate-300 px-3 font-medium dark:border-slate-600"
              :aria-label="`Corregir saldo de ${f.name}`"
              @click="startAdjust(f)"
            >
              Corregir saldo
            </button>
          </li>
        </ul>
      </div>
    </DataState>

    <AdjustBalanceSheet
      v-if="adjusting"
      :fund="adjusting"
      :saving="saving"
      :error-message="adjustError"
      @close="adjusting = null"
      @submit="adjust"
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
import { type FundDto, createMovement, listFunds } from '~/api'
import type { AdjustSubmit } from '~/components/AdjustBalanceSheet.vue'
import { call } from '~/utils/api-error'
import { todayInLima } from '~/utils/format'

useHead({ title: 'Metas · Finanzas' })
const { data: funds, loading, error, load } = useLoader(() => call(listFunds()))
onMounted(load)

const adjusting = ref<{ id: string; name: string; balanceCents: number } | null>(null)
const saving = ref(false)
const adjustError = ref<string | null>(null)
const toast = ref<string | null>(null)

function startAdjust(f: FundDto): void {
  adjustError.value = null
  adjusting.value = { id: f.id, name: f.name, balanceCents: f.balanceCents }
}

async function adjust(a: AdjustSubmit): Promise<void> {
  saving.value = true
  adjustError.value = null
  try {
    await call(
      createMovement({
        body: {
          type: 'ADJUSTMENT',
          occurredOn: todayInLima(),
          amountCents: a.amountCents,
          ...(a.side === 'to' ? { toFundId: a.fundId } : { fromFundId: a.fundId }),
          note: a.note,
        },
      }),
    )
    const name = adjusting.value?.name ?? ''
    adjusting.value = null
    await load()
    toast.value = `Saldo de ${name} corregido`
    setTimeout(() => (toast.value = null), 4000)
  } catch (e) {
    adjustError.value = (e as Error).message
  } finally {
    saving.value = false
  }
}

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

<template>
  <div>
    <header class="px-4 pt-4">
      <NuxtLink to="/plan" class="inline-flex min-h-12 items-center font-medium underline">← Plan</NuxtLink>
      <h1 class="text-2xl font-bold">Día de pago</h1>
      <p v-if="plan" class="text-slate-600 dark:text-slate-300">{{ formatMonthTitle(plan.month) }}</p>
    </header>

    <DataState class="mt-2 px-4" :loading="loading" :error="error" :has-data="!!plan" @retry="start">
      <!-- Ya confirmado -->
      <StateMessage
        v-if="done"
        title="¡Reparto confirmado!"
        :detail="doneText"
        action-label="Ir al inicio"
        @action="navigateTo('/')"
      />
      <StateMessage
        v-else-if="plan && plan.status === 'CONFIRMED'"
        title="Este mes ya está confirmado"
        detail="Puedes ver cómo quedó en el plan."
        action-label="Ver el mes"
        @action="navigateTo(`/plan/${plan.month}`)"
      />

      <form v-else-if="plan" class="flex flex-col gap-4 pb-40" novalidate @submit.prevent="confirm">
        <p class="text-slate-600 dark:text-slate-300">
          Escribe cuánto cobraste. Te propongo el reparto del plan; puedes cambiar cualquier monto antes de confirmar.
        </p>

        <section class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900" aria-labelledby="cobro-h">
          <h2 id="cobro-h" class="text-lg font-bold">Lo que cobraste</h2>
          <label for="salary" class="mt-2 block text-sm font-medium">Sueldo (S/)</label>
          <input
            id="salary"
            v-model="salaryText"
            type="text"
            inputmode="decimal"
            autocomplete="off"
            class="mt-1 w-full rounded-xl border bg-white px-4 py-3 text-2xl font-bold tabular-nums dark:bg-slate-950"
            :class="salaryCents === null ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'"
          >
          <template v-if="hasGratification">
            <label for="grat" class="mt-3 block text-sm font-medium">Gratificación (S/)</label>
            <input
              id="grat"
              v-model="gratText"
              type="text"
              inputmode="decimal"
              autocomplete="off"
              class="mt-1 w-full rounded-xl border bg-white px-4 py-3 text-2xl font-bold tabular-nums dark:bg-slate-950"
              :class="gratCents === null ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'"
            >
          </template>
          <label for="paydate" class="mt-3 block text-sm font-medium">Fecha de cobro</label>
          <input
            id="paydate"
            v-model="payDate"
            type="date"
            class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg dark:border-slate-600 dark:bg-slate-950"
          >
        </section>

        <section
          v-for="g in groups"
          :key="g.title"
          class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 class="text-lg font-bold">{{ g.title }}</h2>
          <ul class="mt-2 flex flex-col gap-3">
            <li v-for="l in g.lines" :key="l.id">
              <label :for="`line-${l.id}`" class="block text-sm font-medium">{{ l.label }}</label>
              <input
                :id="`line-${l.id}`"
                v-model="lineTexts[l.id]"
                type="text"
                inputmode="decimal"
                autocomplete="off"
                class="mt-1 w-full rounded-xl border bg-white px-4 py-3 text-lg font-semibold tabular-nums dark:bg-slate-950"
                :class="lineCents(l.id) === null ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'"
              >
              <p v-if="lineCents(l.id) !== null && lineCents(l.id) !== l.amountCents" class="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Plan: {{ formatSoles(l.amountCents) }}
                <template v-if="lineCents(l.id) === 0"> · se quita este mes</template>
              </p>
            </li>
          </ul>
        </section>

        <p v-if="submitError" class="rounded-xl bg-red-50 p-3 font-medium text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">
          {{ submitError }}
        </p>

        <!-- Resumen siempre visible -->
        <div
          class="fixed inset-x-0 bottom-16 z-10 border-t border-slate-200 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] dark:border-slate-800 dark:bg-slate-900"
        >
          <div class="mx-auto max-w-md">
            <p class="text-lg font-bold" :class="statusClass" role="status" data-testid="balance-status">{{ statusText }}</p>
            <button
              type="submit"
              :disabled="!canConfirm || saving"
              class="mt-2 min-h-14 w-full rounded-2xl bg-emerald-700 text-lg font-bold text-white disabled:opacity-50 active:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950"
            >
              {{ saving ? 'Confirmando…' : 'Confirmar reparto' }}
            </button>
          </div>
        </div>
      </form>
    </DataState>
  </div>
</template>

<script setup lang="ts">
import { type PlanDetailDto, confirmPlan, getPlan, listPlans } from '~/api'
import { ApiError, call } from '~/utils/api-error'

useHead({ title: 'Día de pago · Finanzas' })
const route = useRoute()

const plan = ref<PlanDetailDto | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const saving = ref(false)
const submitError = ref<string | null>(null)
const done = ref(false)
const doneText = ref('')

const salaryText = ref('')
const gratText = ref('')
const payDate = ref(todayInLima())
const lineTexts = reactive<Record<string, string>>({})

async function start(): Promise<void> {
  loading.value = true
  error.value = null
  try {
    const month = (route.query.month as string | undefined) ?? (await call(listPlans())).find((p) => p.status === 'DRAFT')?.month
    if (!month) throw new Error('No hay meses pendientes por repartir.')
    const p = await call(getPlan({ path: { month } }))
    plan.value = p
    salaryText.value = centsToInput(p.salaryCents)
    gratText.value = centsToInput(p.gratificationCents)
    for (const l of p.lines) lineTexts[l.id] = centsToInput(l.amountCents)
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}
onMounted(start)

const hasGratification = computed(
  () => !!plan.value && (plan.value.gratificationCents > 0 || plan.value.lines.some((l) => l.source === 'GRATIFICATION')),
)
const salaryCents = computed(() => parseSolesToCents(salaryText.value))
const gratCents = computed(() => (hasGratification.value ? parseSolesToCents(gratText.value) : 0))
const lineCents = (id: string) => parseSolesToCents(lineTexts[id] ?? '')

const groups = computed(() => {
  const lines = plan.value?.lines ?? []
  const by = (pred: (l: (typeof lines)[number]) => boolean) => lines.filter(pred)
  return [
    { title: 'Gastos fijos', lines: by((l) => l.kind === 'FIXED_EXPENSE') },
    { title: 'Ahorro y fondos', lines: by((l) => l.kind === 'FUND_TRANSFER' && l.source === 'SALARY') },
    { title: 'Préstamo', lines: by((l) => l.kind === 'LOAN_PAYMENT') },
    { title: 'De la gratificación', lines: by((l) => l.source === 'GRATIFICATION') },
  ].filter((g) => g.lines.length > 0)
})

const allValid = computed(
  () => salaryCents.value !== null && gratCents.value !== null && !!payDate.value && (plan.value?.lines ?? []).every((l) => lineCents(l.id) !== null),
)
const balance = computed(() =>
  paydayBalance(
    salaryCents.value ?? 0,
    gratCents.value ?? 0,
    (plan.value?.lines ?? []).map((l) => ({ id: l.id, source: l.source, amountCents: lineCents(l.id) ?? 0 })),
  ),
)
const canConfirm = computed(() => allValid.value && balance.value.ok)
const statusText = computed(() => {
  if (!allValid.value) return 'Revisa los montos marcados en rojo'
  const b = balance.value
  if (!b.ok) return `Faltan ${formatSoles(b.shortfallCents)}: baja algún monto o sube el sueldo`
  if (b.surplusCents === 0) return 'El reparto cuadra justo'
  return `Sobran ${formatSoles(b.surplusCents)} (quedan en Disponible)`
})
const statusClass = computed(() =>
  !canConfirm.value ? 'text-red-700 dark:text-red-400' : 'text-emerald-800 dark:text-emerald-300',
)

async function confirm(): Promise<void> {
  if (!plan.value || !canConfirm.value) return
  saving.value = true
  submitError.value = null
  try {
    const changed = plan.value.lines
      .filter((l) => lineCents(l.id) !== l.amountCents)
      .map((l) => ({ id: l.id, amountCents: lineCents(l.id) as number }))
    const res = await call(
      confirmPlan({
        path: { month: plan.value.month },
        body: {
          payDate: payDate.value,
          salaryCents: salaryCents.value as number,
          ...(hasGratification.value ? { gratificationCents: gratCents.value as number } : {}),
          ...(changed.length > 0 ? { lines: changed } : {}),
        },
      }),
    )
    doneText.value =
      res.surplusCents > 0
        ? `Se registraron ${res.movementsCreated} movimientos. Sobraron ${formatSoles(res.surplusCents)} y quedaron en Disponible.`
        : `Se registraron ${res.movementsCreated} movimientos. Todo el dinero quedó repartido.`
    clearHomeCache()
    done.value = true
  } catch (e) {
    submitError.value = e instanceof ApiError ? e.message : 'No se pudo confirmar. Inténtalo de nuevo.'
  } finally {
    saving.value = false
  }
}
</script>

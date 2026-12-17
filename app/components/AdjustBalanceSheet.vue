<template>
  <div class="fixed inset-0 z-20 flex items-end bg-black/50 sm:items-center sm:justify-center sm:p-4" @click.self="$emit('close')" @keydown.esc="$emit('close')">
    <form
      class="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-3xl sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] dark:bg-slate-900"
      role="dialog"
      aria-modal="true"
      aria-labelledby="adj-title"
      novalidate
      @submit.prevent="submit"
    >
      <div class="flex items-center justify-between">
        <h2 id="adj-title" class="text-xl font-bold">Corregir saldo</h2>
        <button type="button" class="min-h-12 px-3 text-base font-medium underline" @click="$emit('close')">Cerrar</button>
      </div>
      <p class="text-slate-600 dark:text-slate-300">
        {{ fund.name }}: la app calcula {{ formatSoles(fund.balanceCents) }}. Escribe cuánto hay de verdad y se registra un ajuste por la diferencia, con su motivo.
      </p>

      <label for="adj-real" class="mt-3 block text-sm font-medium">Saldo real (S/)</label>
      <input
        id="adj-real"
        ref="realInput"
        v-model="realText"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        placeholder="0.00"
        class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-3xl font-bold tabular-nums dark:border-slate-600 dark:bg-slate-950"
      >

      <p v-if="plan && plan.diffCents !== 0" class="mt-3 rounded-xl bg-slate-100 p-3 font-medium tabular-nums dark:bg-slate-800" data-testid="adj-preview">
        Ajuste: {{ formatDiff(plan.diffCents) }} · el saldo pasará de {{ formatSoles(fund.balanceCents) }} a {{ formatSoles(realCents!) }}
      </p>

      <label for="adj-reason" class="mt-4 block text-sm font-medium">Motivo</label>
      <input
        id="adj-reason"
        v-model="reason"
        type="text"
        maxlength="250"
        autocomplete="off"
        placeholder="Ej.: lo conté mal al empezar"
        class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base dark:border-slate-600 dark:bg-slate-950"
      >

      <p v-if="shownError" class="mt-4 rounded-xl bg-red-50 p-3 font-medium text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">
        {{ shownError }}
      </p>

      <button
        type="submit"
        :disabled="saving"
        class="mt-5 min-h-14 w-full rounded-2xl bg-emerald-700 text-lg font-bold text-white disabled:opacity-60 active:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950"
      >
        {{ saving ? 'Guardando…' : 'Registrar ajuste' }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { adjustmentNote, planAdjustment } from '../utils/adjustment'
import { formatDiff, formatSoles, parseSolesToCents } from '../utils/money'

export interface AdjustSubmit {
  fundId: string
  side: 'to' | 'from'
  amountCents: number
  note: string
}

const props = defineProps<{
  fund: { id: string; name: string; balanceCents: number }
  saving: boolean
  errorMessage: string | null
}>()
const emit = defineEmits<{ close: []; submit: [AdjustSubmit] }>()

const realText = ref('')
const reason = ref('')
const localError = ref<string | null>(null)
const realInput = ref<HTMLInputElement | null>(null)

const realCents = computed(() => parseSolesToCents(realText.value))
const plan = computed(() => (realCents.value === null ? null : planAdjustment(props.fund.balanceCents, realCents.value)))
const shownError = computed(() => localError.value ?? props.errorMessage)

// El aviso de error se quita en cuanto la persona corrige algo.
watch([realText, reason], () => (localError.value = null))

onMounted(async () => {
  await nextTick()
  realInput.value?.focus()
})

function submit(): void {
  localError.value = null
  if (realCents.value === null || !plan.value) {
    localError.value = 'Escribe el saldo real, por ejemplo 1250.50'
    return
  }
  if (plan.value.side === null) {
    localError.value = 'El saldo ya es ese: no hay nada que corregir'
    return
  }
  const note = adjustmentNote(reason.value)
  if (!note) {
    localError.value = reason.value.trim() ? 'El motivo es muy largo (máximo 250 caracteres)' : 'Escribe el motivo de la corrección'
    return
  }
  emit('submit', { fundId: props.fund.id, side: plan.value.side, amountCents: plan.value.amountCents, note })
}
</script>

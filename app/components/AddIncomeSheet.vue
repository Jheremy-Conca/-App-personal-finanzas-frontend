<template>
  <div class="fixed inset-0 z-20 flex items-end bg-black/50 sm:items-center sm:justify-center sm:p-4" @click.self="$emit('close')" @keydown.esc="$emit('close')">
    <form
      class="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-3xl sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] dark:bg-slate-900"
      role="dialog"
      aria-modal="true"
      aria-labelledby="income-title"
      novalidate
      @submit.prevent="submit"
    >
      <div class="flex items-center justify-between">
        <h2 id="income-title" class="text-xl font-bold">Anotar ingreso</h2>
        <button type="button" class="min-h-12 px-3 text-base font-medium underline" @click="$emit('close')">Cerrar</button>
      </div>
      <p class="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Propinas, ventas, extras. Entra a <strong>{{ fundName }}</strong> y sube lo que puedes gastar este mes.
      </p>

      <label for="income-amount" class="mt-3 block text-sm font-medium text-slate-700 dark:text-slate-300">Monto (S/)</label>
      <input
        id="income-amount"
        ref="amountInput"
        v-model="amountText"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        placeholder="0.00"
        class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-3xl font-bold tabular-nums dark:border-slate-600 dark:bg-slate-950"
      >

      <label for="income-note" class="mt-4 block text-sm font-medium text-slate-700 dark:text-slate-300">Nota (opcional)</label>
      <input
        id="income-note"
        v-model="note"
        type="text"
        maxlength="300"
        autocomplete="off"
        placeholder="Ej.: propina, venta"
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
        {{ saving ? 'Guardando…' : 'Guardar ingreso' }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { parseSolesToCents } from '../utils/money'

export interface IncomeSubmit {
  amountCents: number
  note: string
}

const props = defineProps<{ fundName: string; saving: boolean; errorMessage: string | null }>()
const emit = defineEmits<{ close: []; submit: [IncomeSubmit] }>()

const amountText = ref('')
const note = ref('')
const localError = ref<string | null>(null)
const amountInput = ref<HTMLInputElement | null>(null)
const shownError = computed(() => localError.value ?? props.errorMessage)

onMounted(async () => {
  await nextTick()
  amountInput.value?.focus()
})

function submit(): void {
  localError.value = null
  const cents = parseSolesToCents(amountText.value)
  if (cents === null || cents <= 0) {
    localError.value = 'Escribe un monto válido, por ejemplo 15.00'
    return
  }
  emit('submit', { amountCents: cents, note: note.value.trim() })
}
</script>

<template>
  <div class="fixed inset-0 z-20 flex items-end bg-black/50 sm:items-center sm:justify-center sm:p-4" @click.self="$emit('close')" @keydown.esc="$emit('close')">
    <form class="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-3xl sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] dark:bg-slate-900" role="dialog" aria-modal="true" aria-labelledby="eloan-title" novalidate @submit.prevent="submit">
      <div class="flex items-center justify-between">
        <h2 id="eloan-title" class="text-xl font-bold">Corregir préstamo</h2>
        <button type="button" class="min-h-12 px-3 text-base font-medium underline" @click="$emit('close')">Cerrar</button>
      </div>
      <p class="text-slate-600 dark:text-slate-300">
        Escribe cuánto debes hoy de verdad. La app ajusta el monto original del préstamo; tus pagos no se borran.
      </p>

      <label for="eloan-debt" class="mt-3 block text-sm font-medium">Deuda actual (S/)</label>
      <input id="eloan-debt" ref="debtInput" v-model="debt" type="text" inputmode="decimal" autocomplete="off" placeholder="0.00" class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-3xl font-bold tabular-nums dark:border-slate-600 dark:bg-slate-950">

      <label for="eloan-name" class="mt-4 block text-sm font-medium">Nombre</label>
      <input id="eloan-name" v-model="name" type="text" maxlength="60" autocomplete="off" class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base dark:border-slate-600 dark:bg-slate-950">

      <label for="eloan-date" class="mt-4 block text-sm font-medium">Fecha de inicio</label>
      <input id="eloan-date" v-model="startedOn" type="date" class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base dark:border-slate-600 dark:bg-slate-950">

      <p v-if="shownError" class="mt-4 rounded-xl bg-red-50 p-3 font-medium text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{{ shownError }}</p>

      <button type="submit" :disabled="saving" class="mt-5 min-h-14 w-full rounded-2xl bg-emerald-700 text-lg font-bold text-white disabled:opacity-60 active:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950">{{ saving ? 'Guardando…' : 'Guardar cambios' }}</button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { centsToInput } from '../utils/money'
import { type LoanEdit, checkLoanEdit } from '../utils/receivable'

const props = defineProps<{
  loan: { debtCents: number; name: string; startedOn: string }
  saving: boolean
  errorMessage: string | null
}>()
const emit = defineEmits<{ close: []; submit: [LoanEdit] }>()

const debt = ref(centsToInput(props.loan.debtCents))
const name = ref(props.loan.name)
const startedOn = ref(props.loan.startedOn)
const localError = ref<string | null>(null)
const debtInput = ref<HTMLInputElement | null>(null)
const shownError = computed(() => localError.value ?? props.errorMessage)

watch([debt, name, startedOn], () => (localError.value = null))
onMounted(async () => {
  await nextTick()
  debtInput.value?.select()
})

function submit(): void {
  const { value, error } = checkLoanEdit({ debt: debt.value, name: name.value, startedOn: startedOn.value }, props.loan)
  if (!value) {
    localError.value = error
    return
  }
  emit('submit', value)
}
</script>

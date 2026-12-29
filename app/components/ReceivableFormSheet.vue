<template>
  <div class="fixed inset-0 z-20 flex items-end bg-black/50 sm:items-center sm:justify-center sm:p-4" @click.self="$emit('close')" @keydown.esc="$emit('close')">
    <form class="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-3xl sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] dark:bg-slate-900" role="dialog" aria-modal="true" aria-labelledby="rec-title" novalidate @submit.prevent="submit">
      <div class="flex items-center justify-between">
        <h2 id="rec-title" class="text-xl font-bold">{{ initial ? 'Corregir préstamo a otra persona' : 'Anotar a quién le prestaste' }}</h2>
        <button type="button" class="min-h-12 px-3 text-base font-medium underline" @click="$emit('close')">Cerrar</button>
      </div>
      <p class="text-sm text-slate-600 dark:text-slate-300">Es solo una lista: no cambia tus saldos ni lo que puedes gastar.</p>

      <label for="rec-name" class="mt-3 block text-sm font-medium">Persona</label>
      <input id="rec-name" ref="nameInput" v-model="name" type="text" maxlength="60" autocomplete="off" placeholder="Ej.: Carlos" class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base dark:border-slate-600 dark:bg-slate-950">

      <label for="rec-amount" class="mt-4 block text-sm font-medium">Monto prestado (S/)</label>
      <input id="rec-amount" v-model="amount" type="text" inputmode="decimal" autocomplete="off" placeholder="0.00" class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-3xl font-bold tabular-nums dark:border-slate-600 dark:bg-slate-950">

      <label for="rec-date" class="mt-4 block text-sm font-medium">Fecha en que prestaste</label>
      <input id="rec-date" v-model="date" type="date" class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base dark:border-slate-600 dark:bg-slate-950">

      <label for="rec-note" class="mt-4 block text-sm font-medium">Nota (opcional)</label>
      <input id="rec-note" v-model="note" type="text" maxlength="300" autocomplete="off" placeholder="Ej.: para pasajes" class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base dark:border-slate-600 dark:bg-slate-950">

      <p v-if="shownError" class="mt-4 rounded-xl bg-red-50 p-3 font-medium text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{{ shownError }}</p>

      <button type="submit" :disabled="saving" class="mt-5 min-h-14 w-full rounded-2xl bg-emerald-700 text-lg font-bold text-white disabled:opacity-60 active:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950">{{ saving ? 'Guardando…' : initial ? 'Guardar cambios' : 'Guardar' }}</button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { centsToInput } from '../utils/money'
import { type LendInput, checkLend } from '../utils/receivable'

const props = defineProps<{
  initial?: { personName: string; amountCents: number; lentOn: string; note: string | null }
  today: string
  saving: boolean
  errorMessage: string | null
}>()
const emit = defineEmits<{ close: []; submit: [LendInput] }>()

const name = ref(props.initial?.personName ?? '')
const amount = ref(props.initial ? centsToInput(props.initial.amountCents) : '')
const date = ref(props.initial?.lentOn ?? props.today)
const note = ref(props.initial?.note ?? '')
const localError = ref<string | null>(null)
const nameInput = ref<HTMLInputElement | null>(null)
const shownError = computed(() => localError.value ?? props.errorMessage)

watch([name, amount, date, note], () => (localError.value = null))
onMounted(async () => {
  await nextTick()
  nameInput.value?.focus()
})

function submit(): void {
  const { value, error } = checkLend({ name: name.value, amount: amount.value, date: date.value, note: note.value })
  if (!value) {
    localError.value = error
    return
  }
  emit('submit', value)
}
</script>

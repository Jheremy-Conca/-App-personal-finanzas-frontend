<template>
  <div class="fixed inset-0 z-20 flex items-end bg-black/50 sm:items-center sm:justify-center sm:p-4" @click.self="$emit('close')" @keydown.esc="$emit('close')">
    <form class="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-3xl sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] dark:bg-slate-900" role="dialog" aria-modal="true" aria-labelledby="recpay-title" novalidate @submit.prevent="submit">
      <div class="flex items-center justify-between">
        <h2 id="recpay-title" class="text-xl font-bold">Registrar un pago</h2>
        <button type="button" class="min-h-12 px-3 text-base font-medium underline" @click="$emit('close')">Cerrar</button>
      </div>
      <p class="text-slate-600 dark:text-slate-300">
        {{ personName }} te debe todavía <strong class="tabular-nums">{{ formatSoles(pendingCents) }}</strong>.
      </p>

      <label for="recpay-amount" class="mt-3 block text-sm font-medium">Monto que te pagó (S/)</label>
      <input id="recpay-amount" ref="amountInput" v-model="amount" type="text" inputmode="decimal" autocomplete="off" placeholder="0.00" class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-3xl font-bold tabular-nums dark:border-slate-600 dark:bg-slate-950">
      <button type="button" class="mt-2 min-h-12 rounded-xl border border-slate-300 px-4 text-base font-medium dark:border-slate-600" @click="amount = centsToInput(pendingCents)">
        Me pagó todo ({{ formatSoles(pendingCents) }})
      </button>

      <label for="recpay-date" class="mt-4 block text-sm font-medium">Fecha del pago</label>
      <input id="recpay-date" v-model="date" type="date" class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base dark:border-slate-600 dark:bg-slate-950">

      <label for="recpay-note" class="mt-4 block text-sm font-medium">Nota (opcional)</label>
      <input id="recpay-note" v-model="note" type="text" maxlength="300" autocomplete="off" class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base dark:border-slate-600 dark:bg-slate-950">

      <p v-if="shownError" class="mt-4 rounded-xl bg-red-50 p-3 font-medium text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{{ shownError }}</p>

      <button type="submit" :disabled="saving" class="mt-5 min-h-14 w-full rounded-2xl bg-emerald-700 text-lg font-bold text-white disabled:opacity-60 active:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950">{{ saving ? 'Guardando…' : 'Guardar pago' }}</button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { centsToInput, formatSoles } from '../utils/money'
import { checkReceived } from '../utils/receivable'

export interface ReceivedSubmit {
  amountCents: number
  paidOn: string
  note: string
}

const props = defineProps<{ personName: string; pendingCents: number; today: string; saving: boolean; errorMessage: string | null }>()
const emit = defineEmits<{ close: []; submit: [ReceivedSubmit] }>()

const amount = ref('')
const date = ref(props.today)
const note = ref('')
const localError = ref<string | null>(null)
const amountInput = ref<HTMLInputElement | null>(null)
const shownError = computed(() => localError.value ?? props.errorMessage)

watch([amount, date, note], () => (localError.value = null))
onMounted(async () => {
  await nextTick()
  amountInput.value?.focus()
})

function submit(): void {
  const { value, error } = checkReceived({ amount: amount.value, date: date.value, note: note.value }, props.pendingCents)
  if (!value) {
    localError.value = error
    return
  }
  emit('submit', value)
}
</script>

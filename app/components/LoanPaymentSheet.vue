<template>
  <div class="fixed inset-0 z-20 flex items-end bg-black/50 sm:items-center sm:justify-center sm:p-4" @click.self="$emit('close')" @keydown.esc="$emit('close')">
    <form
      class="w-full rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-3xl sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] dark:bg-slate-900"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pay-title"
      novalidate
      @submit.prevent="submit"
    >
      <div class="flex items-center justify-between">
        <h2 id="pay-title" class="text-xl font-bold">Pagar el préstamo</h2>
        <button type="button" class="min-h-12 px-3 text-base font-medium underline" @click="$emit('close')">Cerrar</button>
      </div>
      <p class="text-slate-600 dark:text-slate-300">Debes {{ formatSoles(debtCents) }}. El pago baja la deuda y también tu dinero disponible.</p>

      <label for="pay-amount" class="mt-3 block text-sm font-medium">Monto (S/)</label>
      <input
        id="pay-amount"
        ref="amountInput"
        v-model="amountText"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        placeholder="0.00"
        class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-3xl font-bold tabular-nums dark:border-slate-600 dark:bg-slate-950"
      >

      <label for="pay-fund" class="mt-4 block text-sm font-medium">Sale de</label>
      <select
        id="pay-fund"
        v-model="fundId"
        class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base dark:border-slate-600 dark:bg-slate-950"
      >
        <option v-for="f in funds" :key="f.id" :value="f.id">{{ f.name }} ({{ formatSoles(f.balanceCents) }})</option>
      </select>

      <p v-if="shownError" class="mt-4 rounded-xl bg-red-50 p-3 font-medium text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">
        {{ shownError }}
      </p>

      <button
        type="submit"
        :disabled="saving"
        class="mt-5 min-h-14 w-full rounded-2xl bg-emerald-700 text-lg font-bold text-white disabled:opacity-60 active:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950"
      >
        {{ saving ? 'Guardando…' : 'Registrar pago' }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { formatSoles, parseSolesToCents } from '../utils/money'
import type { SourceFund } from '../utils/spend'

const props = defineProps<{ funds: SourceFund[]; debtCents: number; saving: boolean; errorMessage: string | null }>()
const emit = defineEmits<{ close: []; submit: [{ amountCents: number; fundId: string }] }>()

const amountText = ref('')
const fundId = ref(props.funds[0]?.id ?? '')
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
    localError.value = 'Escribe un monto válido, por ejemplo 350.00'
    return
  }
  if (cents > props.debtCents) {
    localError.value = `No puedes pagar más de lo que debes (${formatSoles(props.debtCents)})`
    return
  }
  if (!fundId.value) {
    localError.value = 'Elige de dónde sale el dinero'
    return
  }
  emit('submit', { amountCents: cents, fundId: fundId.value })
}
</script>

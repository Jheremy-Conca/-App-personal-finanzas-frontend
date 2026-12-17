<template>
  <div class="fixed inset-0 z-20 flex items-end bg-black/50 sm:items-center sm:justify-center sm:p-4" @click.self="$emit('close')" @keydown.esc="$emit('close')">
    <form
      class="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-3xl sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] dark:bg-slate-900"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-title"
      novalidate
      @submit.prevent="submit"
    >
      <div class="flex items-center justify-between">
        <h2 id="quick-title" class="text-xl font-bold">Anotar gasto</h2>
        <button type="button" class="min-h-12 px-3 text-base font-medium underline" @click="$emit('close')">Cerrar</button>
      </div>

      <label for="amount" class="mt-3 block text-sm font-medium text-slate-700 dark:text-slate-300">Monto (S/)</label>
      <input
        id="amount"
        ref="amountInput"
        v-model="amountText"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        placeholder="0.00"
        class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-3xl font-bold tabular-nums dark:border-slate-600 dark:bg-slate-950"
      >

      <fieldset class="mt-4">
        <legend class="text-sm font-medium text-slate-700 dark:text-slate-300">Categoría</legend>
        <p v-if="!orderedCategories.length" class="mt-2 rounded-xl bg-slate-100 p-3 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          Todavía no hay categorías. Se cargan con los datos iniciales.
        </p>
        <div class="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <button
            v-for="c in orderedCategories"
            :key="c.id"
            type="button"
            :aria-pressed="categoryId === c.id"
            class="min-h-12 rounded-xl border px-3 text-base font-medium transition-colors"
            :class="
              categoryId === c.id
                ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-slate-950'
                : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-950'
            "
            @click="categoryId = c.id"
          >
            {{ c.name }}
          </button>
        </div>
      </fieldset>

      <label for="note" class="mt-4 block text-sm font-medium text-slate-700 dark:text-slate-300">Nota (opcional)</label>
      <input
        id="note"
        v-model="note"
        type="text"
        maxlength="300"
        autocomplete="off"
        class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base dark:border-slate-600 dark:bg-slate-950"
      >

      <p v-if="sourceFund" class="mt-4 text-sm text-slate-600 dark:text-slate-300">
        Sale de:
        <label for="source" class="sr-only">Fondo de origen</label>
        <select
          id="source"
          :value="sourceFund.id"
          class="ml-1 rounded-lg border border-slate-300 bg-white px-2 py-2 font-medium dark:border-slate-600 dark:bg-slate-950"
          @change="manualFundId = ($event.target as HTMLSelectElement).value"
        >
          <option v-for="f in funds" :key="f.id" :value="f.id">{{ f.name }} ({{ formatSoles(f.balanceCents) }})</option>
        </select>
      </p>

      <p v-if="shownError" class="mt-4 rounded-xl bg-red-50 p-3 font-medium text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">
        {{ shownError }}
      </p>

      <button
        type="submit"
        :disabled="saving"
        class="mt-5 min-h-14 w-full rounded-2xl bg-emerald-700 text-lg font-bold text-white disabled:opacity-60 active:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950"
      >
        {{ saving ? 'Guardando…' : 'Guardar gasto' }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { formatSoles, parseSolesToCents } from '../utils/money'
import { type SourceFund, pickSourceFund, sortCategories } from '../utils/spend'

export interface ExpenseSubmit {
  amountCents: number
  categoryId: string
  fundId: string
  note: string
}

const props = defineProps<{
  categories: { id: string; name: string }[]
  funds: SourceFund[]
  lastCategoryId: string | null
  saving: boolean
  errorMessage: string | null
}>()
const emit = defineEmits<{ close: []; submit: [ExpenseSubmit] }>()

const amountText = ref('')
const categoryId = ref<string | null>(null)
const note = ref('')
const manualFundId = ref<string | null>(null)
const localError = ref<string | null>(null)
const amountInput = ref<HTMLInputElement | null>(null)

const orderedCategories = computed(() => sortCategories(props.categories, props.lastCategoryId))
const amountCents = computed(() => parseSolesToCents(amountText.value))
const sourceFund = computed(
  () => props.funds.find((f) => f.id === manualFundId.value) ?? pickSourceFund(props.funds, amountCents.value),
)
const shownError = computed(() => localError.value ?? props.errorMessage)

onMounted(async () => {
  await nextTick()
  amountInput.value?.focus()
})

function submit(): void {
  localError.value = null
  if (amountCents.value === null || amountCents.value <= 0) {
    localError.value = 'Escribe un monto válido, por ejemplo 12.50'
    return
  }
  if (!categoryId.value) {
    localError.value = 'Elige una categoría'
    return
  }
  if (!sourceFund.value) {
    localError.value = 'No hay un fondo del que gastar'
    return
  }
  emit('submit', {
    amountCents: amountCents.value,
    categoryId: categoryId.value,
    fundId: sourceFund.value.id,
    note: note.value.trim(),
  })
}
</script>

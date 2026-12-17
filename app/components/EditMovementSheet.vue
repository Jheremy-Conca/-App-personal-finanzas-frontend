<template>
  <div class="fixed inset-0 z-20 flex items-end bg-black/50 sm:items-center sm:justify-center sm:p-4" @click.self="$emit('close')" @keydown.esc="$emit('close')">
    <form
      class="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-3xl sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] dark:bg-slate-900"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-title"
      novalidate
      @submit.prevent="submit"
    >
      <div class="flex items-center justify-between">
        <h2 id="edit-title" class="text-xl font-bold">Editar · {{ TYPE_LABEL[movement.type] }}</h2>
        <button type="button" class="min-h-12 px-3 text-base font-medium underline" @click="$emit('close')">Cerrar</button>
      </div>

      <label for="e-amount" class="mt-3 block text-sm font-medium">Monto (S/)</label>
      <input id="e-amount" v-model="amountText" type="text" inputmode="decimal" autocomplete="off" :class="inputClass + ' text-2xl font-bold tabular-nums'">

      <label for="e-date" class="mt-4 block text-sm font-medium">Fecha</label>
      <input id="e-date" v-model="date" type="date" :class="inputClass">

      <template v-if="fields.category">
        <label for="e-cat" class="mt-4 block text-sm font-medium">Categoría</label>
        <select id="e-cat" v-model="categoryId" :class="inputClass">
          <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
      </template>
      <template v-if="fields.from">
        <label for="e-from" class="mt-4 block text-sm font-medium">Sale de</label>
        <select id="e-from" v-model="fromFundId" :class="inputClass">
          <option v-for="f in funds" :key="f.id" :value="f.id">{{ f.name }}</option>
        </select>
      </template>
      <template v-if="fields.to">
        <label for="e-to" class="mt-4 block text-sm font-medium">Entra a</label>
        <select id="e-to" v-model="toFundId" :class="inputClass">
          <option v-for="f in funds" :key="f.id" :value="f.id">{{ f.name }}</option>
        </select>
      </template>

      <label for="e-note" class="mt-4 block text-sm font-medium">Nota</label>
      <input id="e-note" v-model="note" type="text" maxlength="300" autocomplete="off" :class="inputClass">

      <p v-if="shownError" class="mt-4 rounded-xl bg-red-50 p-3 font-medium text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{{ shownError }}</p>

      <button
        type="submit"
        :disabled="saving"
        class="mt-5 min-h-14 w-full rounded-2xl bg-emerald-700 text-lg font-bold text-white disabled:opacity-60 dark:bg-emerald-400 dark:text-slate-950"
      >
        {{ saving ? 'Guardando…' : 'Guardar cambios' }}
      </button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { MovementDto, UpdateMovementDto } from '~/api'
import { centsToInput, parseSolesToCents } from '../utils/money'
import { TYPE_LABEL, editableFields } from '../utils/movement'

type FundRef = { id: string; name: string }
const props = defineProps<{
  movement: MovementDto
  funds: FundRef[]
  categories: FundRef[]
  saving: boolean
  errorMessage: string | null
}>()
const emit = defineEmits<{ close: []; submit: [UpdateMovementDto] }>()

const inputClass = 'mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base dark:border-slate-600 dark:bg-slate-950'
const m = props.movement
const fields = computed(() => editableFields(m.type, m.toFund !== null))
const amountText = ref(centsToInput(m.amountCents))
const date = ref(m.occurredOn)
const categoryId = ref(m.category?.id ?? '')
const fromFundId = ref(m.fromFund?.id ?? '')
const toFundId = ref(m.toFund?.id ?? '')
const note = ref(m.note ?? '')
const localError = ref<string | null>(null)
const shownError = computed(() => localError.value ?? props.errorMessage)

function submit(): void {
  localError.value = null
  const cents = parseSolesToCents(amountText.value)
  if (cents === null || cents <= 0) {
    localError.value = 'Escribe un monto válido, por ejemplo 12.50'
    return
  }
  if (!date.value) {
    localError.value = 'Elige una fecha'
    return
  }
  const body: UpdateMovementDto = { amountCents: cents, occurredOn: date.value, note: note.value.trim() }
  if (fields.value.category && categoryId.value) body.categoryId = categoryId.value
  if (fields.value.from && fromFundId.value) body.fromFundId = fromFundId.value
  if (fields.value.to && toFundId.value) body.toFundId = toFundId.value
  emit('submit', body)
}
</script>

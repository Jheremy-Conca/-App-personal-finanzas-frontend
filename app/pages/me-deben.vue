<template>
  <div class="pb-8">
    <header class="px-4 pt-4">
      <h1 class="text-2xl font-bold">Me deben</h1>
      <p class="text-sm text-slate-600 dark:text-slate-300">Dinero que prestaste a otras personas. Es una lista aparte: no cambia tus saldos.</p>
    </header>

    <DataState class="mt-4 px-4" :loading="loading" :error="error" :has-data="!!data" @retry="load">
      <div v-if="data" class="flex flex-col gap-4">
        <section class="rounded-2xl bg-emerald-700 p-5 text-white dark:bg-emerald-500 dark:text-slate-950" aria-labelledby="total-h">
          <h2 id="total-h" class="text-base font-medium opacity-90">{{ data.totalPendingCents === 0 ? 'Nadie te debe nada' : 'Te deben en total' }}</h2>
          <p class="mt-1 text-4xl font-extrabold tabular-nums" data-testid="receivable-total">{{ formatSoles(data.totalPendingCents) }}</p>
        </section>

        <button
          type="button"
          class="min-h-14 rounded-2xl bg-emerald-700 text-lg font-bold text-white active:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950"
          @click="openAdd"
        >
          + Anotar a quién le presté
        </button>

        <p v-if="data.items.length === 0" class="rounded-2xl border border-slate-200 bg-white p-4 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          Todavía no anotaste préstamos a otras personas.
        </p>

        <ul class="flex flex-col gap-3" data-testid="receivable-list">
          <li
            v-for="r in visible"
            :key="r.id"
            class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            :data-testid="`receivable-${r.personName}`"
          >
            <div class="flex items-baseline justify-between gap-2">
              <h3 class="text-lg font-bold">{{ r.personName }}</h3>
              <span v-if="r.settled" class="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100">Pagado</span>
              <span v-else class="text-xl font-extrabold tabular-nums">{{ formatSoles(r.pendingCents) }}</span>
            </div>
            <p class="text-sm text-slate-600 tabular-nums dark:text-slate-300">
              Prestaste {{ formatSoles(r.amountCents) }} el {{ formatDate(r.lentOn) }}<span v-if="r.paidCents > 0"> · te devolvió {{ formatSoles(r.paidCents) }}</span>
            </p>
            <p v-if="r.note" class="mt-1 text-sm">{{ r.note }}</p>
            <ProgressBar class="mt-2" :percent="percentPaid(r)" :label="`Cuánto te devolvió ${r.personName}`" />

            <ul v-if="r.payments.length" class="mt-3 divide-y divide-slate-200 text-sm dark:divide-slate-800">
              <li v-for="p in r.payments" :key="p.id" class="flex items-center justify-between gap-2 py-2">
                <span>{{ formatDate(p.paidOn) }}<span v-if="p.note" class="text-slate-600 dark:text-slate-300"> · {{ p.note }}</span></span>
                <span class="flex items-center gap-2">
                  <strong class="tabular-nums">{{ formatSoles(p.amountCents) }}</strong>
                  <button type="button" class="min-h-10 rounded-lg px-2 underline" :aria-label="`Quitar el pago de ${formatSoles(p.amountCents)}`" @click="askDeletePayment(r, p)">Quitar</button>
                </span>
              </li>
            </ul>

            <div class="mt-3 flex flex-wrap gap-2">
              <button
                v-if="!r.settled"
                type="button"
                class="min-h-12 flex-1 rounded-xl border-2 border-emerald-700 px-3 font-semibold text-emerald-800 dark:border-emerald-400 dark:text-emerald-300"
                @click="openPay(r)"
              >
                Registrar pago
              </button>
              <button type="button" class="min-h-12 rounded-xl border border-slate-300 px-4 font-medium dark:border-slate-600" @click="openEdit(r)">Editar</button>
              <button type="button" class="min-h-12 rounded-xl border border-red-300 px-4 font-medium text-red-800 dark:border-red-800 dark:text-red-300" @click="askDelete(r)">Borrar</button>
            </div>
          </li>
        </ul>

        <button
          v-if="remaining > 0"
          type="button"
          class="min-h-12 rounded-2xl border border-slate-300 font-semibold dark:border-slate-600"
          @click="more"
        >
          Ver más ({{ remaining }})
        </button>
      </div>
    </DataState>

    <ReceivableFormSheet
      v-if="form"
      :initial="form.item ?? undefined"
      :today="todayInLima()"
      :saving="saving"
      :error-message="formError"
      @close="form = null"
      @submit="saveForm"
    />
    <ReceivablePaymentSheet
      v-if="paying"
      :person-name="paying.personName"
      :pending-cents="paying.pendingCents"
      :today="todayInLima()"
      :saving="saving"
      :error-message="formError"
      @close="paying = null"
      @submit="savePayment"
    />
    <ConfirmDialog
      v-if="confirm"
      :title="confirm.title"
      :confirm-label="confirm.label"
      :busy="saving"
      :error-message="formError"
      @confirm="runConfirm"
      @cancel="confirm = null"
    >
      {{ confirm.text }}
    </ConfirmDialog>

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
import {
  type ReceivableDto,
  type ReceivablePaymentDto,
  addReceivablePayment,
  createReceivable,
  deleteReceivable,
  deleteReceivablePayment,
  listReceivables,
  updateReceivable,
} from '~/api'
import type { ReceivedSubmit } from '~/components/ReceivablePaymentSheet.vue'
import { ApiError, call } from '~/utils/api-error'
import type { LendInput } from '~/utils/receivable'

useHead({ title: 'Me deben · Finanzas' })
const { data, loading, error, load } = useLoader(() => call(listReceivables()))
const items = computed(() => data.value?.items ?? [])
const { visible, remaining, more, showAll } = useShowMore(items, 8)
onMounted(load)

const form = ref<{ item: ReceivableDto | null } | null>(null)
const paying = ref<ReceivableDto | null>(null)
const confirm = ref<{ title: string; label: string; text: string; run: () => Promise<void> } | null>(null)
const saving = ref(false)
const formError = ref<string | null>(null)
const toast = ref<string | null>(null)

const percentPaid = (r: ReceivableDto): number => Math.min(100, Math.floor((r.paidCents * 100) / r.amountCents))

function flash(text: string): void {
  toast.value = text
  setTimeout(() => (toast.value = null), 4000)
}
const failMessage = (e: unknown): string => (e instanceof ApiError ? e.message : 'No se pudo guardar. Inténtalo de nuevo.')

/** Corre una acción con "guardando" y muestra el error dentro del cuadro abierto. */
async function run(action: () => Promise<void>, done: string): Promise<void> {
  saving.value = true
  formError.value = null
  try {
    await action()
    form.value = null
    paying.value = null
    confirm.value = null
    await load()
    flash(done)
  } catch (e) {
    formError.value = failMessage(e)
  } finally {
    saving.value = false
  }
}

function openAdd(): void {
  formError.value = null
  form.value = { item: null }
}
function openEdit(r: ReceivableDto): void {
  formError.value = null
  form.value = { item: r }
}
function openPay(r: ReceivableDto): void {
  formError.value = null
  paying.value = r
}

async function saveForm(input: LendInput): Promise<void> {
  const editing = form.value?.item
  await run(async () => {
    if (editing) {
      await call(updateReceivable({ path: { id: editing.id }, body: input }))
    } else {
      await call(createReceivable({ body: input }))
    }
  }, editing ? 'Cambios guardados' : `Anotado: ${input.personName} te debe ${formatSoles(input.amountCents)}`)
  if (!formError.value && !editing) showAll()
}

async function savePayment(input: ReceivedSubmit): Promise<void> {
  const r = paying.value
  if (!r) return
  await run(async () => {
    await call(addReceivablePayment({ path: { id: r.id }, body: input }))
  }, `Pago guardado: ${formatSoles(input.amountCents)}`)
}

function askDelete(r: ReceivableDto): void {
  formError.value = null
  confirm.value = {
    title: `¿Borrar a ${r.personName}?`,
    label: 'Sí, borrar',
    text: 'Se borra este préstamo con todos sus pagos. Úsalo solo si lo anotaste por error.',
    run: () => run(async () => void (await call(deleteReceivable({ path: { id: r.id } }))), 'Préstamo borrado'),
  }
}
function askDeletePayment(r: ReceivableDto, p: ReceivablePaymentDto): void {
  formError.value = null
  confirm.value = {
    title: '¿Quitar este pago?',
    label: 'Sí, quitar',
    text: `Se quita el pago de ${formatSoles(p.amountCents)} del ${formatDate(p.paidOn)} y ${r.personName} vuelve a deberte ese monto.`,
    run: () => run(async () => void (await call(deleteReceivablePayment({ path: { id: r.id, paymentId: p.id } }))), 'Pago quitado'),
  }
}
async function runConfirm(): Promise<void> {
  await confirm.value?.run()
}
</script>

<template>
  <div>
    <header class="px-4 pt-4">
      <h1 class="text-2xl font-bold">Movimientos</h1>
    </header>

    <section class="mt-3 px-4" aria-label="Buscar y filtrar">
      <label for="q" class="sr-only">Buscar en las notas</label>
      <input
        id="q"
        v-model="q"
        type="search"
        placeholder="Buscar en las notas…"
        autocomplete="off"
        class="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base dark:border-slate-600 dark:bg-slate-900"
      >
      <button type="button" class="mt-2 min-h-12 text-base font-medium underline" :aria-expanded="showFilters" @click="showFilters = !showFilters">
        {{ showFilters ? 'Ocultar filtros' : 'Filtros' }}<span v-if="activeFilters > 0"> ({{ activeFilters }})</span>
      </button>
      <div v-if="showFilters" class="mt-1 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 p-3 dark:border-slate-800">
        <div>
          <label for="f-type" class="block text-sm font-medium">Tipo</label>
          <select id="f-type" v-model="type" :class="selectClass">
            <option value="">Todos</option>
            <option v-for="(label, key) in TYPE_LABEL" :key="key" :value="key">{{ label }}</option>
          </select>
        </div>
        <div>
          <label for="f-cat" class="block text-sm font-medium">Categoría</label>
          <select id="f-cat" v-model="categoryId" :class="selectClass">
            <option value="">Todas</option>
            <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
        <div class="col-span-2">
          <label for="f-fund" class="block text-sm font-medium">Fondo</label>
          <select id="f-fund" v-model="fundId" :class="selectClass">
            <option value="">Todos</option>
            <option v-for="f in funds" :key="f.id" :value="f.id">{{ f.name }}</option>
          </select>
        </div>
        <div>
          <label for="f-from" class="block text-sm font-medium">Desde</label>
          <input id="f-from" v-model="from" type="date" :class="selectClass">
        </div>
        <div>
          <label for="f-to" class="block text-sm font-medium">Hasta</label>
          <input id="f-to" v-model="to" type="date" :class="selectClass">
        </div>
        <button type="button" class="col-span-2 min-h-12 rounded-xl border border-slate-300 font-medium dark:border-slate-600" @click="clearFilters">
          Quitar filtros
        </button>
      </div>
    </section>

    <p v-if="toast" class="mx-4 mt-3 rounded-xl bg-emerald-50 p-3 font-medium text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200" role="status">
      {{ toast }}
    </p>

    <DataState class="mt-3 px-4" :loading="loading" :error="error" :has-data="items.length > 0 || loaded" @retry="reload">
      <StateMessage
        v-if="items.length === 0"
        tone="info"
        title="No hay movimientos"
        :detail="activeFilters > 0 || q ? 'Prueba quitando filtros o cambiando la búsqueda.' : 'Cuando anotes gastos o confirmes tu día de pago, aparecerán aquí.'"
      />
      <div v-else class="flex flex-col gap-4">
        <section v-for="g in groups" :key="g.date" :aria-label="formatDate(g.date)">
          <h2 class="text-sm font-semibold text-slate-600 dark:text-slate-300">{{ formatDate(g.date) }}</h2>
          <ul class="mt-1 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            <li v-for="m in g.items" :key="m.id">
              <button type="button" class="flex min-h-16 w-full items-center justify-between gap-3 px-4 py-3 text-left" data-testid="movement-row" @click="selected = m">
                <span class="min-w-0">
                  <span class="block truncate font-medium">{{ movementTitle(m) }}</span>
                  <span v-if="m.note" class="block truncate text-sm text-slate-600 dark:text-slate-300">{{ m.note }}</span>
                  <span v-else-if="m.type === 'EXPENSE' && m.fromFund" class="block truncate text-sm text-slate-600 dark:text-slate-300">{{ m.fromFund.name }}</span>
                </span>
                <span class="shrink-0 font-bold tabular-nums" :class="amountClass(m)">
                  {{ sign(m) }}{{ formatSoles(m.amountCents) }}
                </span>
              </button>
            </li>
          </ul>
        </section>
        <button v-if="items.length < total" type="button" :disabled="loading" class="min-h-14 rounded-2xl border border-slate-300 text-base font-bold dark:border-slate-600" @click="more">
          {{ loading ? 'Cargando…' : `Ver más (${total - items.length})` }}
        </button>
      </div>
    </DataState>

    <!-- Detalle -->
    <div v-if="selected && !editing && !confirmingDelete" class="fixed inset-0 z-20 flex items-end bg-black/50 sm:items-center sm:justify-center sm:p-4" @click.self="selected = null" @keydown.esc="selected = null">
      <div class="w-full rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-md sm:rounded-3xl sm:p-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] dark:bg-slate-900" role="dialog" aria-modal="true" aria-labelledby="detail-title">
        <h2 id="detail-title" class="text-xl font-bold">{{ movementTitle(selected) }}</h2>
        <p class="mt-1 text-3xl font-extrabold tabular-nums">{{ formatSoles(selected.amountCents) }}</p>
        <dl class="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-base">
          <dt class="text-slate-600 dark:text-slate-300">Tipo</dt><dd>{{ TYPE_LABEL[selected.type] }}</dd>
          <dt class="text-slate-600 dark:text-slate-300">Fecha</dt><dd>{{ formatDate(selected.occurredOn) }}</dd>
          <template v-if="selected.fromFund"><dt class="text-slate-600 dark:text-slate-300">Sale de</dt><dd>{{ selected.fromFund.name }}</dd></template>
          <template v-if="selected.toFund"><dt class="text-slate-600 dark:text-slate-300">Entra a</dt><dd>{{ selected.toFund.name }}</dd></template>
          <template v-if="selected.note"><dt class="text-slate-600 dark:text-slate-300">Nota</dt><dd>{{ selected.note }}</dd></template>
        </dl>
        <div class="mt-5 grid gap-2">
          <button type="button" class="min-h-14 rounded-2xl bg-emerald-700 text-lg font-bold text-white dark:bg-emerald-400 dark:text-slate-950" @click="startEdit">Editar</button>
          <button type="button" class="min-h-12 rounded-2xl border border-red-700 text-base font-bold text-red-800 dark:border-red-400 dark:text-red-300" @click="startDelete">Eliminar</button>
          <button type="button" class="min-h-12 text-base font-medium underline" @click="selected = null">Cerrar</button>
        </div>
      </div>
    </div>

    <EditMovementSheet
      v-if="selected && editing"
      :movement="selected"
      :funds="funds"
      :categories="categories"
      :saving="busy"
      :error-message="actionError"
      @close="closeAll"
      @submit="saveEdit"
    />

    <ConfirmDialog
      v-if="selected && confirmingDelete"
      title="¿Eliminar este movimiento?"
      confirm-label="Sí, eliminar"
      :busy="busy"
      :error-message="actionError"
      @confirm="doDelete"
      @cancel="closeAll"
    >
      <p>
        <strong>{{ movementTitle(selected) }}</strong> por <strong class="tabular-nums">{{ formatSoles(selected.amountCents) }}</strong>
        del {{ formatDate(selected.occurredOn) }}.
      </p>
      <p class="mt-2">Los saldos se recalculan sin este movimiento. No se puede deshacer.</p>
    </ConfirmDialog>
  </div>
</template>

<script setup lang="ts">
import { type CategoryDto, type FundDto, type MovementDto, type UpdateMovementDto, deleteMovement, listCategories, listFunds, listMovements, updateMovement } from '~/api'
import { ApiError, call } from '~/utils/api-error'
import { formatDate } from '~/utils/format'
import { formatSoles } from '~/utils/money'
import { TYPE_LABEL, movementEffect, movementTitle } from '~/utils/movement'

useHead({ title: 'Movimientos · Finanzas' })

const PAGE = 30
const selectClass = 'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base dark:border-slate-600 dark:bg-slate-950'

const q = ref('')
const type = ref('')
const categoryId = ref('')
const fundId = ref('')
const from = ref('')
const to = ref('')
const showFilters = ref(false)

const items = ref<MovementDto[]>([])
const total = ref(0)
const page = ref(1)
const loading = ref(false)
const loaded = ref(false)
const error = ref<string | null>(null)
const funds = ref<FundDto[]>([])
const categories = ref<CategoryDto[]>([])

const selected = ref<MovementDto | null>(null)
const editing = ref(false)
const confirmingDelete = ref(false)
const busy = ref(false)
const actionError = ref<string | null>(null)
const toast = ref<string | null>(null)

const activeFilters = computed(() => [type.value, categoryId.value, fundId.value, from.value, to.value].filter(Boolean).length)

const groups = computed(() => {
  const out: { date: string; items: MovementDto[] }[] = []
  for (const m of items.value) {
    const last = out.at(-1)
    if (last && last.date === m.occurredOn) last.items.push(m)
    else out.push({ date: m.occurredOn, items: [m] })
  }
  return out
})

function sign(m: MovementDto): string {
  const e = movementEffect(m)
  return e === 'in' ? '+' : e === 'out' ? '−' : ''
}
function amountClass(m: MovementDto): string {
  return movementEffect(m) === 'in' ? 'text-emerald-800 dark:text-emerald-300' : ''
}

function flash(text: string): void {
  toast.value = text
  setTimeout(() => (toast.value = null), 4000)
}

async function fetchPage(p: number): Promise<void> {
  loading.value = true
  error.value = null
  try {
    const res = await call(
      listMovements({
        query: {
          page: p,
          limit: PAGE,
          ...(q.value.trim() ? { q: q.value.trim() } : {}),
          ...(type.value ? { type: type.value as MovementDto['type'] } : {}),
          ...(categoryId.value ? { categoryId: categoryId.value } : {}),
          ...(fundId.value ? { fundId: fundId.value } : {}),
          ...(from.value ? { from: from.value } : {}),
          ...(to.value ? { to: to.value } : {}),
        },
      }),
    )
    items.value = p === 1 ? res.items : [...items.value, ...res.items]
    total.value = res.total
    page.value = p
    loaded.value = true
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

const reload = () => fetchPage(1)
const more = () => fetchPage(page.value + 1)

function clearFilters(): void {
  type.value = categoryId.value = fundId.value = from.value = to.value = ''
}

let timer: ReturnType<typeof setTimeout> | undefined
watch([q, type, categoryId, fundId, from, to], () => {
  clearTimeout(timer)
  timer = setTimeout(reload, 300)
})

onMounted(async () => {
  await reload()
  try {
    ;[funds.value, categories.value] = await Promise.all([call(listFunds()), call(listCategories())])
  } catch {
    // los filtros por fondo/categoría quedan vacíos; la lista igual funciona
  }
})
onBeforeUnmount(() => clearTimeout(timer))

function closeAll(): void {
  selected.value = null
  editing.value = false
  confirmingDelete.value = false
  actionError.value = null
}
function startEdit(): void {
  actionError.value = null
  editing.value = true
}
function startDelete(): void {
  actionError.value = null
  confirmingDelete.value = true
}

async function saveEdit(body: UpdateMovementDto): Promise<void> {
  if (!selected.value) return
  busy.value = true
  actionError.value = null
  try {
    await call(updateMovement({ path: { id: selected.value.id }, body }))
    clearHomeCache()
    closeAll()
    await reload()
    flash('Cambios guardados')
  } catch (e) {
    actionError.value = e instanceof ApiError ? e.message : 'No se pudo guardar. Inténtalo de nuevo.'
  } finally {
    busy.value = false
  }
}

async function doDelete(): Promise<void> {
  if (!selected.value) return
  busy.value = true
  actionError.value = null
  try {
    await call(deleteMovement({ path: { id: selected.value.id } }))
    clearHomeCache()
    closeAll()
    await reload()
    flash('Movimiento eliminado')
  } catch (e) {
    actionError.value = e instanceof ApiError ? e.message : 'No se pudo eliminar. Inténtalo de nuevo.'
  } finally {
    busy.value = false
  }
}
</script>

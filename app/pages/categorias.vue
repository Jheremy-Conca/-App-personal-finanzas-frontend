<template>
  <div>
    <header class="px-4 pt-4">
      <NuxtLink to="/mas" class="text-sm font-medium underline">← Más</NuxtLink>
      <h1 class="mt-1 text-2xl font-bold">Categorías</h1>
      <p class="mt-1 text-slate-600 dark:text-slate-300">Las que ves al anotar un gasto.</p>
    </header>

    <form class="mt-4 flex items-end gap-2 px-4" novalidate @submit.prevent="add">
      <div class="grow">
        <label for="new-name" class="block text-sm font-medium">Nueva categoría</label>
        <input
          id="new-name"
          v-model="newName"
          type="text"
          maxlength="40"
          autocomplete="off"
          placeholder="Ej.: Mascotas"
          class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-lg dark:border-slate-600 dark:bg-slate-950"
        >
      </div>
      <button
        type="submit"
        :disabled="busy"
        class="min-h-12 rounded-xl bg-emerald-700 px-5 font-bold text-white disabled:opacity-60 active:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950"
      >
        Agregar
      </button>
    </form>
    <p v-if="formError" class="mx-4 mt-2 rounded-xl bg-red-50 p-3 font-medium text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{{ formError }}</p>

    <DataState class="mt-4 px-4" :loading="loading" :error="error" :has-data="!!categories" @retry="load">
      <p v-if="categories && categories.length === 0" class="rounded-2xl border border-slate-200 p-4 text-slate-600 dark:border-slate-800 dark:text-slate-300">
        Todavía no tienes categorías. Agrega la primera arriba.
      </p>
      <ul v-else-if="categories" class="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        <li v-for="c in visible" :key="c.id" class="p-3">
          <form v-if="editingId === c.id" class="flex items-center gap-2" novalidate @submit.prevent="rename(c.id)">
            <label :for="`edit-${c.id}`" class="sr-only">Nuevo nombre de {{ c.name }}</label>
            <input
              :id="`edit-${c.id}`"
              v-model="editName"
              type="text"
              maxlength="40"
              autocomplete="off"
              class="min-h-12 min-w-0 grow rounded-xl border border-slate-300 bg-white px-3 text-lg dark:border-slate-600 dark:bg-slate-950"
            >
            <button type="submit" :disabled="busy" class="min-h-12 rounded-xl bg-emerald-700 px-4 font-semibold text-white disabled:opacity-60 dark:bg-emerald-400 dark:text-slate-950">Guardar</button>
            <button type="button" class="min-h-12 rounded-xl border border-slate-300 px-3 font-medium dark:border-slate-600" @click="editingId = null">Cancelar</button>
          </form>
          <div v-else class="flex items-center justify-between gap-2">
            <span class="min-w-0 break-words text-lg font-medium">{{ c.name }}</span>
            <span class="flex shrink-0 gap-2">
              <button type="button" class="min-h-12 rounded-xl border border-slate-300 px-3 font-medium dark:border-slate-600" :aria-label="`Renombrar ${c.name}`" @click="startEdit(c)">Renombrar</button>
              <button type="button" class="min-h-12 rounded-xl border border-red-300 px-3 font-medium text-red-800 dark:border-red-800 dark:text-red-300" :aria-label="`Ocultar ${c.name}`" @click="hiding = c">Ocultar</button>
            </span>
          </div>
        </li>
      </ul>
      <button
        v-if="remaining > 0"
        type="button"
        class="mt-3 min-h-14 w-full rounded-2xl border border-slate-300 text-base font-bold dark:border-slate-600"
        @click="more"
      >
        Ver más categorías ({{ remaining }})
      </button>
    </DataState>

    <ConfirmDialog
      v-if="hiding"
      title="¿Ocultar esta categoría?"
      confirm-label="Sí, ocultar"
      :busy="busy"
      :error-message="hideError"
      @confirm="hide"
      @cancel="closeHide"
    >
      <p>
        <strong>{{ hiding.name }}</strong> ya no saldrá al anotar gastos nuevos. Tus gastos anteriores y los reportes la conservan, y puedes volver a agregarla con el mismo nombre.
      </p>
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
import { type CategoryDto, createCategory, hideCategory, listCategories, renameCategory } from '~/api'
import { call } from '~/utils/api-error'
import { checkCategoryName } from '~/utils/category'

useHead({ title: 'Categorías · Finanzas' })
const { data: categories, loading, error, load } = useLoader(() => call(listCategories()))
onMounted(load)
const { visible, remaining, more, showAll } = useShowMore(categories, 8)

const newName = ref('')
const formError = ref<string | null>(null)
const busy = ref(false)
const editingId = ref<string | null>(null)
const editName = ref('')
const hiding = ref<CategoryDto | null>(null)
const hideError = ref<string | null>(null)
const toast = ref<string | null>(null)

function flash(text: string): void {
  toast.value = text
  setTimeout(() => (toast.value = null), 4000)
}

async function add(): Promise<void> {
  formError.value = null
  const { name, error: bad } = checkCategoryName(newName.value)
  if (bad) {
    formError.value = bad
    return
  }
  busy.value = true
  try {
    await call(createCategory({ body: { name } }))
    newName.value = ''
    await load()
    showAll()
    flash(`Agregaste "${name}"`)
  } catch (e) {
    formError.value = (e as Error).message
  } finally {
    busy.value = false
  }
}

function startEdit(c: CategoryDto): void {
  formError.value = null
  editingId.value = c.id
  editName.value = c.name
}

async function rename(id: string): Promise<void> {
  formError.value = null
  const { name, error: bad } = checkCategoryName(editName.value)
  if (bad) {
    formError.value = bad
    return
  }
  busy.value = true
  try {
    await call(renameCategory({ path: { id }, body: { name } }))
    editingId.value = null
    await load()
    flash('Nombre cambiado')
  } catch (e) {
    formError.value = (e as Error).message
  } finally {
    busy.value = false
  }
}

function closeHide(): void {
  hiding.value = null
  hideError.value = null
}

async function hide(): Promise<void> {
  if (!hiding.value) return
  busy.value = true
  hideError.value = null
  try {
    await call(hideCategory({ path: { id: hiding.value.id } }))
    const name = hiding.value.name
    closeHide()
    await load()
    flash(`"${name}" quedó oculta`)
  } catch (e) {
    hideError.value = (e as Error).message
  } finally {
    busy.value = false
  }
}
</script>

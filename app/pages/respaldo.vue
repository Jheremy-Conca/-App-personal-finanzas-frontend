<template>
  <div>
    <header class="px-4 pt-4">
      <h1 class="text-2xl font-bold">Respaldo</h1>
      <p class="text-slate-600 dark:text-slate-300">Descarga tus datos o restáuralos desde un archivo.</p>
    </header>

    <p v-if="toast" class="mx-4 mt-3 rounded-xl bg-emerald-50 p-3 font-medium text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200" role="status">{{ toast }}</p>
    <p v-if="exportError" class="mx-4 mt-3 rounded-xl bg-red-50 p-3 font-medium text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{{ exportError }}</p>

    <section class="mx-4 mt-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900" aria-labelledby="exp-h">
      <h2 id="exp-h" class="text-lg font-bold">Exportar</h2>
      <p class="mt-1 text-slate-600 dark:text-slate-300">El archivo JSON tiene todo y sirve para restaurar. Los CSV se abren en Excel.</p>
      <button type="button" :disabled="downloading" class="mt-3 min-h-14 w-full rounded-2xl bg-emerald-700 text-lg font-bold text-white disabled:opacity-60 dark:bg-emerald-400 dark:text-slate-950" @click="download('/export/json', `finanzas-respaldo-${today}.json`)">
        Descargar todo (JSON)
      </button>
      <div class="mt-3 grid grid-cols-2 gap-2">
        <button v-for="d in CSV_DATASETS" :key="d.key" type="button" :disabled="downloading" class="min-h-12 rounded-xl border border-slate-300 font-medium disabled:opacity-60 dark:border-slate-600" @click="download(`/export/csv/${d.key}`, `finanzas-${d.key}-${today}.csv`)">
          {{ d.label }} (CSV)
        </button>
      </div>
    </section>

    <section class="mx-4 mt-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900" aria-labelledby="res-h">
      <h2 id="res-h" class="text-lg font-bold">Restaurar desde JSON</h2>
      <p class="mt-1 rounded-xl bg-amber-50 p-3 text-amber-950 dark:bg-amber-950 dark:text-amber-100">
        Restaurar <strong>reemplaza todos tus datos actuales</strong> (fondos, movimientos, metas, planes y préstamo). Tu usuario no cambia. Antes de seguir, descarga un respaldo actual.
      </p>
      <label for="file" class="mt-3 block text-sm font-medium">Archivo de respaldo (.json)</label>
      <input id="file" type="file" accept="application/json,.json" class="mt-1 w-full text-base" @change="onFile">
      <p v-if="fileError" class="mt-3 rounded-xl bg-red-50 p-3 font-medium text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{{ fileError }}</p>

      <div v-if="parsed" class="mt-3">
        <p class="font-semibold">Este archivo contiene:</p>
        <ul class="mt-1 text-slate-700 dark:text-slate-300" data-testid="restore-summary">
          <li v-for="c in parsed.summary.counts" :key="c.label">{{ c.label }}: <strong>{{ c.count }}</strong></li>
        </ul>
        <p v-if="parsed.summary.exportedAt" class="mt-1 text-sm text-slate-600 dark:text-slate-300">Exportado: {{ formatDate(parsed.summary.exportedAt.slice(0, 10)) }}</p>

        <label for="word" class="mt-4 block text-sm font-medium">Para confirmar, escribe <strong>{{ RESTORE_WORD }}</strong></label>
        <input id="word" v-model="typed" type="text" autocomplete="off" autocapitalize="characters" class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base dark:border-slate-600 dark:bg-slate-950">
        <p v-if="restoreError" class="mt-3 rounded-xl bg-red-50 p-3 font-medium text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">{{ restoreError }}</p>
        <button type="button" :disabled="!canRestore(typed) || restoring" class="mt-3 min-h-14 w-full rounded-2xl bg-red-700 text-lg font-bold text-white disabled:opacity-50 dark:bg-red-400 dark:text-slate-950" @click="restore">
          {{ restoring ? 'Restaurando…' : 'Restaurar y reemplazar todo' }}
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { restoreJson } from '~/api'
import { ApiError, call, messageFromError } from '~/utils/api-error'
import { CSV_DATASETS, RESTORE_WORD, canRestore, parseBackupText } from '~/utils/backup'
import { formatDate, todayInLima } from '~/utils/format'

useHead({ title: 'Respaldo · Finanzas' })

const today = todayInLima()
const config = useRuntimeConfig()
const toast = ref<string | null>(null)
const exportError = ref<string | null>(null)
const downloading = ref(false)
const parsed = ref<ReturnType<typeof parseBackupText> | null>(null)
const fileError = ref<string | null>(null)
const typed = ref('')
const restoring = ref(false)
const restoreError = ref<string | null>(null)

async function download(path: string, filename: string): Promise<void> {
  downloading.value = true
  exportError.value = null
  try {
    const res = await fetch(`${config.public.apiBase as string}${path}`, { credentials: 'include' })
    if (res.status === 401) {
      useState('session').value = null
      await navigateTo('/login')
      return
    }
    if (!res.ok) throw new ApiError(res.status, messageFromError(res.status, await res.json().catch(() => null)))
    const url = URL.createObjectURL(await res.blob())
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.value = `Descargado: ${filename}`
    setTimeout(() => (toast.value = null), 5000)
  } catch (e) {
    exportError.value = e instanceof ApiError ? e.message : 'No se pudo descargar. Revisa tu conexión e inténtalo de nuevo.'
  } finally {
    downloading.value = false
  }
}

async function onFile(e: Event): Promise<void> {
  parsed.value = null
  fileError.value = null
  restoreError.value = null
  typed.value = ''
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (file.size > 10 * 1024 * 1024) {
    fileError.value = 'El archivo es demasiado grande (máximo 10 MB).'
    return
  }
  try {
    parsed.value = parseBackupText(await file.text())
  } catch (err) {
    fileError.value = (err as Error).message
  }
}

async function restore(): Promise<void> {
  if (!parsed.value || !canRestore(typed.value)) return
  restoring.value = true
  restoreError.value = null
  try {
    const r = await call(restoreJson({ body: { confirm: RESTORE_WORD, backup: parsed.value.backup } }))
    clearHomeCache()
    parsed.value = null
    typed.value = ''
    toast.value = `Restaurado: ${r.funds} fondos, ${r.movements} movimientos, ${r.plans} planes.`
  } catch (e) {
    restoreError.value = e instanceof ApiError ? e.message : 'No se pudo restaurar. Tus datos no cambiaron.'
  } finally {
    restoring.value = false
  }
}
</script>

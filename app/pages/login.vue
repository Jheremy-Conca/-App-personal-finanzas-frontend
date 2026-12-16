<template>
  <main class="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-6">
    <div>
      <h1 class="text-3xl font-bold">Finanzas</h1>
      <p class="mt-1 text-slate-600 dark:text-slate-300">Inicia sesión para ver tu dinero.</p>
    </div>

    <form class="flex flex-col gap-4" novalidate @submit.prevent="submit">
      <div>
        <label for="username" class="block text-sm font-medium">Usuario</label>
        <input
          id="username"
          v-model="username"
          type="text"
          autocomplete="username"
          autocapitalize="none"
          autocorrect="off"
          required
          class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg dark:border-slate-600 dark:bg-slate-900"
        >
      </div>
      <div>
        <label for="password" class="block text-sm font-medium">Contraseña</label>
        <input
          id="password"
          v-model="password"
          type="password"
          autocomplete="current-password"
          required
          class="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg dark:border-slate-600 dark:bg-slate-900"
        >
      </div>

      <p v-if="error" class="rounded-xl bg-red-50 p-3 font-medium text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">
        {{ error }}
      </p>

      <button
        type="submit"
        :disabled="busy"
        class="min-h-14 rounded-2xl bg-emerald-700 text-lg font-bold text-white disabled:opacity-60 active:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950"
      >
        {{ busy ? 'Entrando…' : 'Entrar' }}
      </button>
    </form>
  </main>
</template>

<script setup lang="ts">
import { ApiError } from '~/utils/api-error'

definePageMeta({ layout: false })
useHead({ title: 'Entrar · Finanzas' })
const { signIn } = useSession()
const username = ref('')
const password = ref('')
const busy = ref(false)
const error = ref<string | null>(null)

async function submit(): Promise<void> {
  error.value = null
  if (!username.value.trim() || !password.value) {
    error.value = 'Escribe tu usuario y tu contraseña'
    return
  }
  busy.value = true
  try {
    await signIn(username.value.trim(), password.value)
    await navigateTo('/')
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : 'Algo salió mal. Inténtalo de nuevo.'
    password.value = ''
  } finally {
    busy.value = false
  }
}
</script>

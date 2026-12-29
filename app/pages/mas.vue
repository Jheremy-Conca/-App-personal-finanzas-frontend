<template>
  <div>
    <header class="px-4 pt-4">
      <h1 class="text-2xl font-bold">Más</h1>
    </header>
    <ul class="mt-4 flex flex-col gap-3 px-4">
      <li v-for="l in links" :key="l.to">
        <NuxtLink :to="l.to" class="flex min-h-16 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 active:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:active:bg-slate-800">
          <span class="text-2xl" aria-hidden="true">{{ l.icon }}</span>
          <span>
            <span class="block text-lg font-bold">{{ l.label }}</span>
            <span class="block text-sm text-slate-600 dark:text-slate-300">{{ l.hint }}</span>
          </span>
        </NuxtLink>
      </li>
    </ul>
    <div class="mt-6 flex gap-2 px-4">
      <button type="button" class="min-h-12 flex-1 rounded-xl border border-slate-300 font-medium dark:border-slate-700" :aria-label="`Tema: ${label}. Toca para cambiar`" @click="cycle">Tema: {{ label }}</button>
      <button type="button" class="min-h-12 flex-1 rounded-xl border border-slate-300 font-medium dark:border-slate-700" @click="logout">Salir</button>
    </div>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Más · Finanzas' })
const { label, cycle } = useTheme()
const { signOut } = useSession()
const links = [
  { to: '/prestamo', icon: '💳', label: 'Préstamo', hint: 'Pagos, deuda y fecha estimada de término' },
  { to: '/me-deben', icon: '🤝', label: 'Me deben', hint: 'A quién le prestaste y cuánto te falta cobrar' },
  { to: '/categorias', icon: '🏷️', label: 'Categorías', hint: 'Agregar, renombrar u ocultar las de tus gastos' },
  { to: '/reportes', icon: '📊', label: 'Reportes', hint: 'Gastos por categoría y evolución del ahorro' },
  { to: '/respaldo', icon: '💾', label: 'Respaldo', hint: 'Exportar a CSV o JSON y restaurar' },
]
async function logout(): Promise<void> {
  await signOut()
  await navigateTo('/login')
}
</script>

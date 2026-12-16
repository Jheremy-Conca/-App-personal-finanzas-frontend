<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] dark:border-slate-800 dark:bg-slate-900"
    aria-label="Secciones"
  >
    <ul class="mx-auto grid max-w-md grid-cols-5">
      <li v-for="item in items" :key="item.to">
        <NuxtLink
          :to="item.to"
          class="flex min-h-16 flex-col items-center justify-center gap-0.5 text-sm font-medium"
          :class="isActive(item.to) ? 'text-emerald-800 dark:text-emerald-300' : 'text-slate-600 dark:text-slate-400'"
          :aria-current="isActive(item.to) ? 'page' : undefined"
        >
          <span class="text-xl" aria-hidden="true">{{ item.icon }}</span>
          {{ item.label }}
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>

<script setup lang="ts">
const route = useRoute()
const items = [
  { to: '/', label: 'Inicio', icon: '🏠' },
  { to: '/movimientos', label: 'Movim.', icon: '🧾' },
  { to: '/metas', label: 'Metas', icon: '🎯' },
  { to: '/plan', label: 'Plan', icon: '📅' },
  { to: '/mas', label: 'Más', icon: '⋯' },
]
const MORE_PAGES = ['/mas', '/prestamo', '/reportes', '/respaldo']
const isActive = (to: string) =>
  to === '/' ? route.path === '/' : to === '/mas' ? MORE_PAGES.some((p) => route.path.startsWith(p)) : route.path.startsWith(to)
</script>

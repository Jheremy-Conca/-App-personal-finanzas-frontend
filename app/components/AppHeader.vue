<template>
  <header class="flex items-center justify-between gap-2 px-4 pt-4">
    <div>
      <p class="text-sm text-slate-600 dark:text-slate-300">Hola,</p>
      <h1 class="text-xl font-bold">{{ username }}</h1>
    </div>
    <div class="flex gap-2">
      <button
        type="button"
        class="min-h-12 rounded-xl border border-slate-300 px-3 text-sm font-medium dark:border-slate-700"
        :aria-label="`Tema: ${label}. Toca para cambiar`"
        @click="cycle"
      >
        {{ label }}
      </button>
      <button
        type="button"
        class="min-h-12 rounded-xl border border-slate-300 px-3 text-sm font-medium dark:border-slate-700"
        @click="$emit('logout')"
      >
        Salir
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
defineProps<{ username: string }>()
defineEmits<{ logout: [] }>()
const { label, cycle } = useTheme()
</script>

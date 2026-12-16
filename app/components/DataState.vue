<template>
  <div>
    <template v-if="loading && !hasData">
      <div v-for="n in 3" :key="n" class="mb-4 h-28 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
      <p class="sr-only" role="status">Cargando…</p>
    </template>
    <StateMessage
      v-else-if="error && !hasData"
      tone="error"
      title="No pudimos cargar esto"
      :detail="error"
      action-label="Reintentar"
      @action="$emit('retry')"
    />
    <slot v-else />
  </div>
</template>

<script setup lang="ts">
defineProps<{ loading: boolean; error: string | null; hasData: boolean }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <div
    class="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
    role="progressbar"
    :aria-valuenow="percent"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-label="label"
  >
    <div class="h-full rounded-full bg-emerald-600 dark:bg-emerald-400" :style="{ width: `${percent}%` }" />
  </div>
</template>

<script setup lang="ts">
defineProps<{ percent: number; label: string }>()
</script>

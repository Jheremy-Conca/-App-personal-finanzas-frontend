<template>
  <div
    class="rounded-2xl border border-slate-200 bg-white p-5 text-center dark:border-slate-800 dark:bg-slate-900"
    :role="tone === 'error' ? 'alert' : 'status'"
  >
    <p class="text-lg font-semibold" :class="tone === 'error' ? 'text-red-700 dark:text-red-400' : ''">{{ title }}</p>
    <p v-if="detail" class="mt-1 text-slate-600 dark:text-slate-300">{{ detail }}</p>
    <button
      v-if="actionLabel"
      type="button"
      class="mt-4 min-h-12 rounded-xl bg-emerald-700 px-6 text-base font-semibold text-white active:bg-emerald-800 dark:bg-emerald-400 dark:text-slate-950"
      @click="$emit('action')"
    >
      {{ actionLabel }}
    </button>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ title: string; detail?: string; actionLabel?: string; tone?: 'error' | 'info' }>(), {
  tone: 'info',
  detail: undefined,
  actionLabel: undefined,
})
defineEmits<{ action: [] }>()
</script>

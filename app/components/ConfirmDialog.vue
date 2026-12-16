<template>
  <div class="fixed inset-0 z-30 flex items-end bg-black/50 sm:items-center sm:justify-center" @click.self="$emit('cancel')" @keydown.esc="$emit('cancel')">
    <div
      class="w-full rounded-t-3xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:max-w-md sm:rounded-3xl dark:bg-slate-900"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      aria-describedby="confirm-detail"
    >
      <h2 id="confirm-title" class="text-xl font-bold">{{ title }}</h2>
      <div id="confirm-detail" class="mt-2 text-slate-700 dark:text-slate-300"><slot /></div>
      <p v-if="errorMessage" class="mt-3 rounded-xl bg-red-50 p-3 font-medium text-red-800 dark:bg-red-950 dark:text-red-200" role="alert">
        {{ errorMessage }}
      </p>
      <div class="mt-5 grid gap-2">
        <button
          ref="confirmBtn"
          type="button"
          :disabled="busy"
          class="min-h-14 rounded-2xl bg-red-700 text-lg font-bold text-white disabled:opacity-60 dark:bg-red-400 dark:text-slate-950"
          @click="$emit('confirm')"
        >
          {{ busy ? 'Un momento…' : confirmLabel }}
        </button>
        <button type="button" class="min-h-12 rounded-2xl border border-slate-300 text-base font-medium dark:border-slate-600" @click="$emit('cancel')">
          Cancelar
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string; confirmLabel: string; busy?: boolean; errorMessage?: string | null }>()
defineEmits<{ confirm: []; cancel: [] }>()
</script>

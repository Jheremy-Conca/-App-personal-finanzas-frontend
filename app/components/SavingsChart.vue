<template>
  <figure class="text-[#257de0] dark:text-[#338ced]">
    <div ref="box" class="relative select-none">
      <svg
        :viewBox="`0 0 ${W} ${H}`"
        class="block w-full touch-pan-y"
        role="img"
        :aria-label="`Ahorro total por mes. Último mes: ${formatSoles(last ?? 0)}`"
        @pointermove="onMove"
        @pointerdown="onMove"
        @pointerleave="active = null"
      >
        <!-- cuadrícula tenue + eje Y -->
        <g class="text-slate-200 dark:text-slate-700">
          <line v-for="t in yTicks" :key="t.v" :x1="PAD.l" :x2="W - PAD.r" :y1="PAD.t + t.y" :y2="PAD.t + t.y" stroke="currentColor" stroke-width="1" />
        </g>
        <g class="fill-slate-600 dark:fill-slate-300" font-size="11" text-anchor="end">
          <text v-for="t in yTicks" :key="t.v" :x="PAD.l - 6" :y="PAD.t + t.y + 4">{{ t.label }}</text>
        </g>
        <g class="fill-slate-600 dark:fill-slate-300" font-size="11" text-anchor="middle">
          <text v-for="i in xTicks" :key="i" :x="PAD.l + pts[i]!.x" :y="H - 8">{{ shortMonth(months[i]!) }}</text>
        </g>

        <g :transform="`translate(${PAD.l} ${PAD.t})`">
          <path v-if="pts.length > 1" :d="areaPath" fill="currentColor" fill-opacity="0.1" />
          <path :d="linePath" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
          <!-- marcador del último mes siempre visible -->
          <circle v-if="pts.length" :cx="pts.at(-1)!.x" :cy="pts.at(-1)!.y" r="4" fill="currentColor" class="stroke-white dark:stroke-slate-900" stroke-width="2" />
          <g v-if="active !== null">
            <line :x1="pts[active]!.x" :x2="pts[active]!.x" y1="0" :y2="innerH" class="stroke-slate-400 dark:stroke-slate-500" stroke-width="1" />
            <circle :cx="pts[active]!.x" :cy="pts[active]!.y" r="5" fill="currentColor" class="stroke-white dark:stroke-slate-900" stroke-width="2" />
          </g>
        </g>
      </svg>
      <div
        v-if="active !== null"
        class="pointer-events-none absolute top-0 z-10 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow dark:border-slate-700 dark:bg-slate-800"
        :style="{ left: tooltipLeft }"
        role="status"
      >
        <p class="font-semibold text-slate-900 dark:text-slate-100">{{ formatMonthTitle(months[active]!) }}</p>
        <p class="tabular-nums text-slate-800 dark:text-slate-200">{{ formatSoles(totals[active]!) }}</p>
      </div>
    </div>
    <figcaption class="sr-only">Gráfico de línea del ahorro total al cierre de cada mes. La tabla de abajo tiene los mismos datos.</figcaption>
  </figure>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { nearestIndex, niceMaxSoles, toPoints, visibleTickIndexes } from '../utils/chart'
import { formatMonthTitle } from '../utils/format'
import { shortMonth } from '../utils/months'
import { formatSoles } from '../utils/money'

const props = defineProps<{ months: string[]; totals: number[] }>()

const W = 360
const H = 220
const PAD = { l: 52, r: 12, t: 12, b: 28 }
const innerW = W - PAD.l - PAD.r
const innerH = H - PAD.t - PAD.b

const box = ref<HTMLElement | null>(null)
const active = ref<number | null>(null)

const max = computed(() => niceMaxSoles(Math.max(0, ...props.totals)) * 100)
const pts = computed(() => toPoints(props.totals, max.value, innerW, innerH))
const last = computed(() => props.totals.at(-1))
const xTicks = computed(() => visibleTickIndexes(props.months.length, 6))
const yTicks = computed(() =>
  [0, 1, 2, 3, 4].map((k) => {
    const v = (max.value / 4) * k
    return { v, y: innerH - (v / max.value) * innerH, label: `S/ ${Math.round(v / 100).toLocaleString('es-PE')}` }
  }),
)
const linePath = computed(() => pts.value.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' '))
const areaPath = computed(() => `${linePath.value} L${pts.value.at(-1)!.x.toFixed(1)} ${innerH} L${pts.value[0]!.x.toFixed(1)} ${innerH} Z`)

const tooltipLeft = computed(() => {
  if (active.value === null) return '0'
  const pct = ((PAD.l + pts.value[active.value]!.x) / W) * 100
  return `clamp(0px, calc(${pct}% - 60px), calc(100% - 130px))`
})

function onMove(e: PointerEvent): void {
  const el = box.value
  if (!el || props.months.length === 0) return
  const rect = el.getBoundingClientRect()
  const x = ((e.clientX - rect.left) / rect.width) * W - PAD.l
  active.value = nearestIndex(Math.min(Math.max(x, 0), innerW), props.months.length, innerW)
}
</script>

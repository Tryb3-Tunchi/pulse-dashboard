<template>
  <div class="metric-card group relative overflow-hidden rounded-xl border border-border bg-card p-4 transition-all duration-300 hover:border-opacity-60"
    :style="{ '--accent': metric.color }">

    <!-- Glow accent top border -->
    <div class="absolute inset-x-0 top-0 h-px"
      :style="{ background: `linear-gradient(90deg, transparent, ${metric.color}80, transparent)` }" />

    <!-- Background glow -->
    <div class="pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full opacity-10 blur-2xl transition-opacity group-hover:opacity-20"
      :style="{ background: metric.color }" />

    <div class="relative">
      <!-- Label -->
      <p class="font-mono text-xs uppercase tracking-widest text-slate-500">{{ metric.label }}</p>

      <!-- Value -->
      <div class="mt-2 flex items-end gap-2">
        <span class="font-mono text-2xl font-bold tracking-tight text-white">
          {{ formatVal }}
        </span>
        <span class="mb-0.5 font-mono text-xs text-slate-500">{{ metric.unit }}</span>
      </div>

      <!-- Change badge -->
      <div class="mt-2 flex items-center justify-between">
        <span
          class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-xs font-semibold"
          :class="metric.trend === 'up'
            ? 'bg-acid/10 text-acid'
            : metric.trend === 'down'
              ? 'bg-danger/10 text-danger'
              : 'bg-slate-700 text-slate-400'"
        >
          <span>{{ metric.trend === 'up' ? '▲' : metric.trend === 'down' ? '▼' : '─' }}</span>
          {{ formatChange(metric.change) }}
        </span>

        <!-- Mini sparkline -->
        <svg class="h-8 w-16" viewBox="0 0 64 32" preserveAspectRatio="none">
          <polyline
            :points="sparklinePoints"
            fill="none"
            :stroke="metric.color"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            opacity="0.8"
          />
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { MetricCard } from '@/types'
import { formatCompact, formatChange } from '@/utils/formatters'

const props = defineProps<{ metric: MetricCard }>()

const formatVal = computed(() => {
  if (props.metric.id === 'latency') return Math.round(props.metric.value).toString()
  if (props.metric.id === 'trades')  return Math.round(props.metric.value).toLocaleString()
  return formatCompact(props.metric.value)
})

const sparklinePoints = computed(() => {
  const data = props.metric.sparkline
  if (!data.length) return ''
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  return data.map((v, i) => {
    const x = (i / (data.length - 1)) * 64
    const y = 32 - ((v - min) / range) * 28 - 2
    return `${x},${y}`
  }).join(' ')
})
</script>
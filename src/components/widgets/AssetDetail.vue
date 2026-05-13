<template>
  <div class="flex h-full flex-col gap-4 p-4">
    <!-- Asset header -->
    <div class="flex items-start justify-between">
      <div>
        <div class="flex items-center gap-2 mb-1">
          <span class="h-3 w-3 rounded-full animate-pulse" :style="{ background: asset.color }" />
          <span class="font-mono text-xs uppercase tracking-widest text-slate-500">{{ asset.symbol }}</span>
        </div>
        <p class="font-mono text-3xl font-bold text-white tracking-tight">
          {{ formatPrice(asset.current) }}
        </p>
        <span
          class="mt-1 inline-flex items-center gap-1 font-mono text-sm font-semibold"
          :class="asset.changePercent >= 0 ? 'text-acid' : 'text-danger'"
        >
          {{ asset.changePercent >= 0 ? '▲' : '▼' }}
          {{ Math.abs(asset.changePercent).toFixed(2) }}%
        </span>
      </div>
      <div class="text-right">
        <p class="font-mono text-xs text-slate-500 mb-1">VOL 24H</p>
        <p class="font-mono text-sm font-semibold text-slate-300">{{ formatVolume(asset.volume) }}</p>
      </div>
    </div>

    <!-- OHLC row -->
    <div class="grid grid-cols-3 gap-2">
      <div v-for="stat in stats" :key="stat.label"
        class="rounded-lg border border-border bg-void/60 px-3 py-2">
        <p class="font-mono text-xs text-slate-600 mb-1">{{ stat.label }}</p>
        <p class="font-mono text-sm font-semibold" :style="{ color: stat.color }">
          {{ formatPrice(stat.value) }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { AssetSeries } from '@/types'
import { formatPrice, formatVolume } from '@/utils/formatters'

const props = defineProps<{ asset: AssetSeries }>()

const stats = computed(() => [
  { label: 'OPEN',  value: props.asset.open,    color: '#94a3b8' },
  { label: 'HIGH',  value: props.asset.high,    color: '#a8ff3e' },
  { label: 'LOW',   value: props.asset.low,     color: '#ff3b5c' },
])
</script>
<template>
  <div class="flex items-center gap-6 overflow-x-auto scrollbar-none px-1 py-0.5">
    <div
      v-for="asset in assets"
      :key="asset.id"
      class="flex flex-shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 transition-all duration-300 cursor-pointer hover:border-opacity-80"
      :class="activeAssets.includes(asset.id) ? 'border-opacity-60 bg-card' : 'border-border/30 opacity-50'"
      :style="activeAssets.includes(asset.id) ? { borderColor: asset.color + '60' } : {}"
      @click="store.toggleAsset(asset.id)"
    >
      <span class="h-2 w-2 rounded-full animate-pulse" :style="{ background: asset.color }" />
      <span class="font-mono text-xs font-semibold text-slate-300">{{ asset.symbol.split('/')[0] }}</span>
      <span class="font-mono text-sm font-bold" :style="{ color: asset.color }">
        {{ formatPrice(asset.current) }}
      </span>
      <span
        class="font-mono text-xs font-semibold"
        :class="asset.changePercent >= 0 ? 'text-acid' : 'text-danger'"
      >
        {{ formatChange(asset.changePercent) }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useDashboardStore } from '@/stores/dashboard'
import { formatPrice, formatChange } from '@/utils/formatters'

const store = useDashboardStore()
const { assets, activeAssets } = storeToRefs(store)
</script>
<template>
  <div class="flex flex-wrap items-center gap-3">

    <!-- Stream toggle -->
    <button
      @click="store.toggleStream()"
      class="flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-all duration-200"
      :class="status === 'running'
        ? 'border-neon/40 bg-neon/10 text-neon hover:bg-neon/20'
        : 'border-danger/40 bg-danger/10 text-danger hover:bg-danger/20'"
    >
      <span v-if="status === 'running'" class="flex items-center gap-1.5">
        <span class="h-1.5 w-1.5 rounded-full bg-neon animate-pulse" />
        LIVE
        <span class="text-neon/60">▮▮</span>
      </span>
      <span v-else class="flex items-center gap-1.5">
        <span class="h-1.5 w-1.5 rounded-full bg-danger" />
        PAUSED
        <span class="text-danger/60">▶</span>
      </span>
    </button>

    <!-- Time range -->
    <div class="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
      <button
        v-for="r in ranges"
        :key="r.value"
        @click="store.setTimeRange(r.value)"
        class="rounded px-2.5 py-1 font-mono text-xs transition-all duration-150"
        :class="timeRange === r.value
          ? 'bg-plasma/20 text-plasma font-semibold'
          : 'text-slate-500 hover:text-slate-300'"
      >
        {{ r.label }}
      </button>
    </div>

    <!-- Tick speed -->
    <div class="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5">
      <span class="font-mono text-xs text-slate-500">SPEED</span>
      <div class="flex gap-1">
        <button
          v-for="s in speeds"
          :key="s.ms"
          @click="setSpeed(s.ms)"
          class="rounded px-2 py-0.5 font-mono text-xs transition-all"
          :class="currentSpeed === s.ms
            ? 'bg-solar/20 text-solar font-semibold'
            : 'text-slate-500 hover:text-slate-300'"
        >
          {{ s.label }}
        </button>
      </div>
    </div>

    <!-- Tick counter -->
    <div class="ml-auto flex items-center gap-1.5 font-mono text-xs text-slate-600">
      <span class="text-slate-500">TICK</span>
      <span class="tabular-nums text-slate-400">{{ tickCount.toLocaleString() }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useDashboardStore } from '@/stores/dashboard'
import type { TimeRange } from '@/types'

const store = useDashboardStore()
const { status, timeRange, tickCount } = storeToRefs(store)

const ranges: { label: string; value: TimeRange }[] = [
  { label: '1M',   value: '1m'   },
  { label: '5M',   value: '5m'   },
  { label: '15M',  value: '15m'  },
  { label: '1H',   value: '1h'   },
  { label: 'LIVE', value: 'live' },
]

const speeds = [
  { label: '0.5×', ms: 1600 },
  { label: '1×',   ms: 800  },
  { label: '2×',   ms: 400  },
  { label: '4×',   ms: 200  },
]

const currentSpeed = ref(800)

function setSpeed(ms: number) {
  currentSpeed.value = ms
  store.setTickRate(ms)
}
</script>
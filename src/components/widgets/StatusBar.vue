<template>
  <div class="flex items-center justify-between px-6 py-2 border-b border-border bg-panel/80 backdrop-blur-sm">
    <!-- Left: Brand -->
    <div class="flex items-center gap-3">
      <div class="flex items-center gap-1.5">
        <div class="relative">
          <div class="h-6 w-6 rounded-lg flex items-center justify-center"
            style="background: linear-gradient(135deg, #00ffe0 0%, #bf5af2 100%)">
            <svg class="h-3.5 w-3.5 text-void" fill="currentColor" viewBox="0 0 24 24">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
            </svg>
          </div>
        </div>
        <span class="font-mono text-sm font-bold tracking-widest text-white">PULSE</span>
        <span class="font-mono text-xs text-slate-600 tracking-widest">ANALYTICS</span>
      </div>
      <div class="h-4 w-px bg-border" />
      <div class="flex items-center gap-1.5">
        <span
          class="h-1.5 w-1.5 rounded-full"
          :class="status === 'running' ? 'bg-neon animate-pulse' : 'bg-danger'"
        />
        <span class="font-mono text-xs" :class="status === 'running' ? 'text-neon' : 'text-danger'">
          {{ status === 'running' ? 'STREAMING' : 'PAUSED' }}
        </span>
      </div>
    </div>

    <!-- Center: Live clock -->
    <div class="hidden md:flex items-center gap-2 font-mono text-xs text-slate-500">
      <span class="text-slate-600">UTC</span>
      <span class="tabular-nums text-slate-300">{{ clock }}</span>
    </div>

    <!-- Right: System metrics -->
    <div class="flex items-center gap-4">
      <div class="hidden sm:flex items-center gap-3 font-mono text-xs text-slate-500">
        <span class="flex items-center gap-1.5">
          <span class="text-slate-600">LATENCY</span>
          <span class="text-acid">{{ latency }}ms</span>
        </span>
        <span class="flex items-center gap-1.5">
          <span class="text-slate-600">ASSETS</span>
          <span class="text-plasma">{{ activeCount }}</span>
        </span>
      </div>
      <div class="h-4 w-px bg-border" />
      <div class="flex items-center gap-1.5">
        <div class="flex gap-0.5">
          <span v-for="i in 4" :key="i"
            class="h-3 w-0.5 rounded-full transition-all duration-300"
            :class="i <= signalBars ? 'bg-neon' : 'bg-border'"
            :style="{ height: (4 + i * 3) + 'px' }"
          />
        </div>
        <span class="font-mono text-xs text-slate-500">FEED</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useDashboardStore } from '@/stores/dashboard'

const store = useDashboardStore()
const { status, activeAssets, tickCount } = storeToRefs(store)

const clock = ref('')
const latency = ref(12)
let clockTimer: ReturnType<typeof setInterval>
let latencyTimer: ReturnType<typeof setInterval>

const activeCount = computed(() => activeAssets.value.length)
const signalBars  = computed(() => status.value === 'running' ? 4 : 1)

onMounted(() => {
  updateClock()
  clockTimer   = setInterval(updateClock, 1000)
  latencyTimer = setInterval(() => {
    latency.value = Math.floor(Math.random() * 8) + 8
  }, 2000)
})

onUnmounted(() => {
  clearInterval(clockTimer)
  clearInterval(latencyTimer)
})

function updateClock() {
  clock.value = new Date().toISOString().slice(11, 19)
}
</script>
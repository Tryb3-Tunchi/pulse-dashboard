<template>
  <div class="flex h-screen flex-col overflow-hidden bg-void font-sans">

    <!-- ── Status Bar ─────────────────────────────── -->
    <StatusBar />

    <!-- ── Ticker strip ───────────────────────────── -->
    <div class="border-b border-border bg-panel/60 px-4 py-2.5">
      <AssetTicker />
    </div>

    <!-- ── Controls bar ──────────────────────────── -->
    <div class="border-b border-border bg-panel/40 px-4 py-2.5">
      <DashboardControls />
    </div>

    <!-- ── Main layout ────────────────────────────── -->
    <div class="flex flex-1 overflow-hidden">

      <!-- LEFT: Main charts column -->
      <div class="flex flex-1 flex-col gap-0 overflow-y-auto overflow-x-hidden">

        <!-- Row 1: Metric cards -->
        <div class="grid grid-cols-2 gap-3 p-4 pb-0 lg:grid-cols-4">
          <MetricCard
            v-for="metric in metrics"
            :key="metric.id"
            :metric="metric"
          />
        </div>

        <!-- Row 2: Main area chart + asset detail -->
        <div class="grid grid-cols-1 gap-3 p-4 pb-0 lg:grid-cols-3">

          <!-- Primary area chart -->
          <div class="panel lg:col-span-2 flex flex-col">
            <div class="flex items-center justify-between px-4 pt-4 pb-2">
              <div class="flex items-center gap-2">
                <span class="font-mono text-xs uppercase tracking-widest text-slate-500">Price Action</span>
                <span class="rounded px-1.5 py-0.5 font-mono text-xs"
                  :style="{ color: primaryAsset.color, background: primaryAsset.color + '15' }">
                  {{ primaryAsset.symbol }}
                </span>
              </div>
              <!-- Chart type switcher -->
              <div class="flex items-center gap-1 rounded-lg border border-border bg-void p-1">
                <button
                  v-for="t in chartTypes"
                  :key="t.value"
                  @click="activeChart = t.value"
                  class="rounded px-2.5 py-1 font-mono text-xs transition-all"
                  :class="activeChart === t.value
                    ? 'bg-neon/15 text-neon font-semibold'
                    : 'text-slate-600 hover:text-slate-300'"
                >{{ t.label }}</button>
              </div>
            </div>
            <div class="flex-1 min-h-[220px] px-2 pb-3">
              <AreaChart v-if="activeChart === 'area'" :series="primaryAsset" />
              <LineChart v-else-if="activeChart === 'line'" :series="visibleAssets" />
              <BarChart  v-else :assets="visibleAssets" />
            </div>
          </div>

          <!-- Asset detail panel -->
          <div class="panel">
            <AssetDetail :asset="primaryAsset" />
          </div>
        </div>

        <!-- Row 3: Multi-line + Radar -->
        <div class="grid grid-cols-1 gap-3 p-4 pb-0 lg:grid-cols-2">

          <!-- Multi-asset line chart -->
          <div class="panel flex flex-col">
            <div class="flex items-center gap-2 px-4 pt-4 pb-2">
              <span class="font-mono text-xs uppercase tracking-widest text-slate-500">Multi-Asset</span>
              <div class="flex gap-1.5 ml-2">
                <span
                  v-for="a in visibleAssets"
                  :key="a.id"
                  class="h-2 w-2 rounded-full"
                  :style="{ background: a.color }"
                  :title="a.symbol"
                />
              </div>
            </div>
            <div class="flex-1 min-h-[200px] px-2 pb-3">
              <LineChart :series="visibleAssets" />
            </div>
          </div>

          <!-- Radar chart -->
          <div class="panel flex flex-col">
            <div class="px-4 pt-4 pb-2">
              <span class="font-mono text-xs uppercase tracking-widest text-slate-500">Strength Radar</span>
            </div>
            <div class="flex-1 min-h-[200px] px-2 pb-3">
              <RadarChart :assets="visibleAssets" />
            </div>
          </div>
        </div>

        <!-- Row 4: Performance bar chart -->
        <div class="p-4">
          <div class="panel flex flex-col">
            <div class="px-4 pt-4 pb-2">
              <span class="font-mono text-xs uppercase tracking-widest text-slate-500">
                24H Performance
              </span>
            </div>
            <div class="min-h-[160px] px-2 pb-3">
              <BarChart :assets="visibleAssets" />
            </div>
          </div>
        </div>

      </div>

      <!-- RIGHT: Activity feed sidebar -->
      <div class="hidden xl:flex w-80 flex-shrink-0 flex-col border-l border-border bg-panel/40">
        <ActivityFeed />
      </div>
    </div>

    <!-- Mobile activity feed (bottom drawer on small screens) -->
    <div class="xl:hidden border-t border-border bg-panel">
      <button
        @click="showFeedMobile = !showFeedMobile"
        class="flex w-full items-center justify-between px-4 py-2.5"
      >
        <div class="flex items-center gap-2">
          <span class="h-1.5 w-1.5 rounded-full bg-neon animate-pulse" />
          <span class="font-mono text-xs uppercase text-slate-400">Live Feed</span>
          <span class="rounded-full bg-neon/10 px-1.5 font-mono text-xs text-neon">
            {{ events.length }}
          </span>
        </div>
        <span class="font-mono text-xs text-slate-500 transition-transform duration-200"
          :class="showFeedMobile ? 'rotate-180' : ''">▼</span>
      </button>
      <Transition name="drawer">
        <div v-if="showFeedMobile" class="h-64 border-t border-border">
          <ActivityFeed />
        </div>
      </Transition>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, onUnmounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useDashboardStore } from '@/stores/dashboard'

// Components
import StatusBar       from '@/components/widgets/StatusBar.vue'
import AssetTicker     from '@/components/widgets/AssetTicker.vue'
import DashboardControls from '@/components/controls/DashboardControls.vue'
import MetricCard      from '@/components/widgets/MetricCard.vue'
import AssetDetail     from '@/components/widgets/AssetDetail.vue'
import ActivityFeed    from '@/components/widgets/ActivityFeed.vue'
import AreaChart       from '@/components/charts/AreaChart.vue'
import LineChart       from '@/components/charts/LineChart.vue'
import BarChart        from '@/components/charts/BarChart.vue'
import RadarChart      from '@/components/charts/RadarChart.vue'

const store = useDashboardStore()
const { metrics, visibleAssets, primaryAsset, events } = storeToRefs(store)

const activeChart    = ref<'area' | 'line' | 'bar'>('area')
const showFeedMobile = ref(false)

const chartTypes = [
  { label: 'AREA', value: 'area' },
  { label: 'LINE', value: 'line' },
  { label: 'BAR',  value: 'bar'  },
]

// Cleanup store intervals on app unmount
onUnmounted(() => store.cleanup())
</script>

<style>
/* Global panel style */
.panel {
  @apply rounded-xl border border-border bg-card overflow-hidden;
}

/* Drawer animation */
.drawer-enter-active,
.drawer-leave-active { transition: all 0.25s ease; }
.drawer-enter-from,
.drawer-leave-to     { max-height: 0; opacity: 0; }
.drawer-enter-to,
.drawer-leave-from   { max-height: 256px; opacity: 1; }

/* Scrollbar */
::-webkit-scrollbar       { width: 4px; height: 4px; }
::-webkit-scrollbar-thumb { background: #1e2d45; border-radius: 2px; }
::-webkit-scrollbar-track { background: transparent; }

/* Tabular nums everywhere mono is used */
.font-mono { font-variant-numeric: tabular-nums; }
</style>
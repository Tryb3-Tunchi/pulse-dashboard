import { defineStore } from 'pinia'
import { ref, computed, shallowRef } from 'vue'
import type { AssetSeries, ActivityEvent, MetricCard, TimeRange, StreamStatus } from '@/types'
import {
  initAssets, tickAsset, generateEvent,
  initMetrics, tickMetric, generateVolumeBars,
} from '@/utils/generator'

const MAX_EVENTS   = 50   // keep feed lean
const TICK_RATE_MS = 800  // update interval

export const useDashboardStore = defineStore('dashboard', () => {

  // ── State ──────────────────────────────────────────
  // shallowRef prevents deep reactivity on large arrays — key perf optimization
  const assets      = shallowRef<AssetSeries[]>(initAssets())
  const metrics     = shallowRef<MetricCard[]>(initMetrics())
  const events      = shallowRef<ActivityEvent[]>([])
  const status      = ref<StreamStatus>('running')
  const timeRange   = ref<TimeRange>('live')
  const activeAssets = ref<string[]>(['btc', 'eth', 'sol', 'bnb', 'arb'])
  const tickCount   = ref(0)
  const lastTick    = ref(Date.now())

  let intervalId: ReturnType<typeof setInterval> | null = null

  // ── Computed ───────────────────────────────────────
  const visibleAssets = computed(() =>
    assets.value.filter(a => activeAssets.value.includes(a.id))
  )

  const primaryAsset = computed(() =>
    assets.value.find(a => a.id === activeAssets.value[0]) ?? assets.value[0]
  )

  const totalMarketCap = computed(() =>
    assets.value.reduce((sum, a) => sum + a.current * a.volume, 0)
  )

  // ── Tick function — runs every TICK_RATE_MS ────────
  function tick() {
    if (status.value !== 'running') return

    // Update all asset prices
    assets.value = assets.value.map(tickAsset)

    // Update metrics
    metrics.value = metrics.value.map(tickMetric)

    // Generate random events (~40% chance per tick)
    if (Math.random() < 0.4) {
      const evt = generateEvent(assets.value)
      const next = [evt, ...events.value].slice(0, MAX_EVENTS)
      events.value = next
    }

    tickCount.value++
    lastTick.value = Date.now()
  }

  // ── Stream controls ────────────────────────────────
  function startStream() {
    if (intervalId) return
    status.value = 'running'
    intervalId = setInterval(tick, TICK_RATE_MS)
  }

  function pauseStream() {
    status.value = 'paused'
    if (intervalId) { clearInterval(intervalId); intervalId = null }
  }

  function resumeStream() {
    startStream()
  }

  function toggleStream() {
    status.value === 'running' ? pauseStream() : resumeStream()
  }

  // ── Cleanup — must be called on unmount ───────────
  function cleanup() {
    if (intervalId) { clearInterval(intervalId); intervalId = null }
  }

  // ── Controls ───────────────────────────────────────
  function setTimeRange(range: TimeRange) {
    timeRange.value = range
  }

  function toggleAsset(id: string) {
    const idx = activeAssets.value.indexOf(id)
    if (idx === -1) {
      activeAssets.value = [...activeAssets.value, id]
    } else if (activeAssets.value.length > 1) {
      activeAssets.value = activeAssets.value.filter(a => a !== id)
    }
  }

  function setTickRate(ms: number) {
    if (intervalId) { clearInterval(intervalId); intervalId = null }
    if (status.value === 'running') {
      intervalId = setInterval(tick, ms)
    }
  }

  // ── Init ──────────────────────────────────────────
  startStream()

  return {
    assets, metrics, events, status, timeRange,
    activeAssets, tickCount, lastTick,
    visibleAssets, primaryAsset, totalMarketCap,
    startStream, pauseStream, resumeStream, toggleStream,
    setTimeRange, toggleAsset, setTickRate, cleanup,
  }
})
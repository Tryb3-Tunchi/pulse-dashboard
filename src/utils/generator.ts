// utils/generator.ts
// Realistic mock streaming data generator.
// Uses Geometric Brownian Motion for price simulation
// — same model used by real financial simulators.

import type { AssetSeries, ActivityEvent, VolumeBar, MetricCard } from '@/types'

// ── Constants ──────────────────────────────────────────
export const ASSETS = [
  { id: 'btc',  name: 'Bitcoin',  symbol: 'BTC/USD', color: '#ff6b35', base: 67000 },
  { id: 'eth',  name: 'Ethereum', symbol: 'ETH/USD', color: '#bf5af2', base: 3800  },
  { id: 'sol',  name: 'Solana',   symbol: 'SOL/USD', color: '#00ffe0', base: 180   },
  { id: 'bnb',  name: 'BNB',      symbol: 'BNB/USD', color: '#ffb800', base: 590   },
  { id: 'arb',  name: 'Arbitrum', symbol: 'ARB/USD', color: '#38bdf8', base: 1.12  },
]

const MAX_POINTS = 200   // circular buffer size — prevents memory leaks

// ── Geometric Brownian Motion tick ─────────────────────
// drift: slight upward bias; sigma: volatility
export function nextPrice(prev: number, sigma = 0.002): number {
  const drift  = 0.00005
  const random = (Math.random() - 0.5) * 2  // [-1, 1]
  const shock  = sigma * random * Math.sqrt(1)
  return Math.max(prev * Math.exp(drift + shock), 0.01)
}

// ── Initialise asset series ────────────────────────────
export function initAssets(): AssetSeries[] {
  return ASSETS.map(a => {
    const points = []
    let price = a.base
    const now = Date.now()
    // Pre-fill 60 historical points
    for (let i = 59; i >= 0; i--) {
      price = nextPrice(price)
      points.push({
        timestamp: now - i * 1000,
        value: price,
        change: 0,
      })
    }
    const current = points[points.length - 1].value
    const open    = points[0].value
    return {
      id: a.id, name: a.name, symbol: a.symbol, color: a.color,
      points,
      current, open,
      high: Math.max(...points.map(p => p.value)),
      low:  Math.min(...points.map(p => p.value)),
      changePercent: ((current - open) / open) * 100,
      volume: Math.floor(Math.random() * 5000000) + 1000000,
    }
  })
}

// ── Tick a single asset ────────────────────────────────
export function tickAsset(series: AssetSeries): AssetSeries {
  const prev    = series.current
  const next    = nextPrice(prev)
  const change  = next - prev
  const newPoint = { timestamp: Date.now(), value: next, change }

  // Circular buffer — drop oldest if over limit
  const points = series.points.length >= MAX_POINTS
    ? [...series.points.slice(1), newPoint]
    : [...series.points, newPoint]

  const high = Math.max(series.high, next)
  const low  = Math.min(series.low,  next)

  return {
    ...series,
    points,
    current: next,
    high, low,
    changePercent: ((next - series.open) / series.open) * 100,
    volume: series.volume + Math.floor(Math.random() * 10000),
  }
}

// ── Generate activity event ────────────────────────────
const EVENT_TEMPLATES = [
  { type: 'trade',  severity: 'info',     msg: (a: string, v: number) => `${a} trade executed at $${v.toFixed(2)}` },
  { type: 'alert',  severity: 'high',     msg: (a: string, v: number) => `${a} price spike detected +${(Math.random()*3+1).toFixed(2)}%` },
  { type: 'signal', severity: 'medium',   msg: (a: string, _: number) => `RSI overbought signal on ${a}` },
  { type: 'breach', severity: 'critical', msg: (a: string, v: number) => `${a} breached resistance at $${v.toFixed(2)}` },
  { type: 'signal', severity: 'low',      msg: (a: string, _: number) => `MACD crossover detected on ${a}` },
  { type: 'info',   severity: 'info',     msg: (a: string, v: number) => `${a} 24h volume surpassed $${(v/1e6).toFixed(1)}M` },
  { type: 'alert',  severity: 'medium',   msg: (a: string, _: number) => `Whale wallet movement detected on ${a}` },
  { type: 'breach', severity: 'high',     msg: (a: string, v: number) => `${a} support level broken at $${v.toFixed(2)}` },
]

let eventCounter = 0
export function generateEvent(assets: AssetSeries[]): ActivityEvent {
  const asset    = assets[Math.floor(Math.random() * assets.length)]
  const template = EVENT_TEMPLATES[Math.floor(Math.random() * EVENT_TEMPLATES.length)]
  eventCounter++
  return {
    id:        `evt-${Date.now()}-${eventCounter}`,
    timestamp: Date.now(),
    type:      template.type as ActivityEvent['type'],
    severity:  template.severity as ActivityEvent['severity'],
    asset:     asset.symbol,
    message:   template.msg(asset.symbol, asset.current),
    value:     asset.current,
  }
}

// ── Generate volume bars ───────────────────────────────
export function generateVolumeBars(asset: AssetSeries): VolumeBar[] {
  const bars: VolumeBar[] = []
  const now = Date.now()
  for (let i = 19; i >= 0; i--) {
    bars.push({
      timestamp: now - i * 3000,
      volume: Math.floor(Math.random() * 800000) + 100000,
      side: Math.random() > 0.5 ? 'buy' : 'sell',
    })
  }
  return bars
}

// ── Generate metric cards ──────────────────────────────
export function initMetrics(): MetricCard[] {
  return [
    { id: 'tvl',     label: 'Total Value Locked', value: 48_320_000, unit: '$',   change: 2.4,  trend: 'up',   color: '#00ffe0', sparkline: genSparkline(48000000, 8) },
    { id: 'vol24h',  label: '24h Volume',          value: 12_840_000, unit: '$',   change: -1.2, trend: 'down', color: '#bf5af2', sparkline: genSparkline(12000000, 8) },
    { id: 'trades',  label: 'Trades / min',         value: 2847,       unit: '',    change: 8.1,  trend: 'up',   color: '#ff6b35', sparkline: genSparkline(2500, 8)      },
    { id: 'latency', label: 'Avg Latency',          value: 12,         unit: 'ms',  change: -0.5, trend: 'up',   color: '#a8ff3e', sparkline: genSparkline(12, 8)         },
  ]
}

export function tickMetric(m: MetricCard): MetricCard {
  const delta   = (Math.random() - 0.48) * m.value * 0.02
  const next    = Math.max(m.value + delta, 0)
  const change  = ((next - m.value) / m.value) * 100
  const sparkline = [...m.sparkline.slice(1), next]
  return {
    ...m,
    value: next,
    change,
    trend: change > 0.1 ? 'up' : change < -0.1 ? 'down' : 'flat',
    sparkline,
  }
}

function genSparkline(base: number, len: number): number[] {
  const out = []
  let v = base
  for (let i = 0; i < len; i++) {
    v += (Math.random() - 0.5) * base * 0.05
    out.push(Math.max(v, 0))
  }
  return out
}
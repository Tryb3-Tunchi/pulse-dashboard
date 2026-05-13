// ── Core data models ───────────────────────────────────

export interface TickerPoint {
  timestamp: number   // unix ms
  value: number
  change: number      // delta from previous
}

export interface AssetSeries {
  id: string
  name: string
  symbol: string
  color: string
  points: TickerPoint[]
  current: number
  open: number
  high: number
  low: number
  changePercent: number
  volume: number
}

export interface MetricCard {
  id: string
  label: string
  value: number
  unit: string
  change: number        // percent change
  trend: 'up' | 'down' | 'flat'
  color: string
  sparkline: number[]
}

export interface ActivityEvent {
  id: string
  timestamp: number
  type: 'trade' | 'alert' | 'signal' | 'breach' | 'info'
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info'
  asset: string
  message: string
  value?: number
}

export interface VolumeBar {
  timestamp: number
  volume: number
  side: 'buy' | 'sell'
}

export interface HeatmapCell {
  asset: string
  hour: number
  value: number
}

export type TimeRange = '1m' | '5m' | '15m' | '1h' | 'live'

export type StreamStatus = 'running' | 'paused' | 'connecting' | 'error'

export interface DashboardState {
  status: StreamStatus
  timeRange: TimeRange
  activeAssets: string[]
  tickRate: number      // ms between updates
}
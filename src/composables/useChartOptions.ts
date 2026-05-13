import type { AssetSeries } from '@/types'
import { formatPrice, formatTime } from '@/utils/formatters'

const BASE = {
  animation: false,        // disable for real-time performance
  backgroundColor: 'transparent',
  grid: { left: '2%', right: '2%', top: '8%', bottom: '12%', containLabel: true },
  tooltip: {
    trigger: 'axis',
    backgroundColor: '#0d1424',
    borderColor: '#1e2d45',
    borderWidth: 1,
    textStyle: { color: '#e2e8f0', fontFamily: 'JetBrains Mono', fontSize: 11 },
    axisPointer: { type: 'cross', lineStyle: { color: '#00ffe040' } },
  },
  legend: {
    textStyle: { color: '#64748b', fontSize: 11 },
    inactiveColor: '#334155',
  },
}

// ── Line chart options ─────────────────────────────────
export function buildLineOptions(series: AssetSeries[]) {
  return {
    ...BASE,
    xAxis: {
      type: 'time',
      axisLine:   { lineStyle: { color: '#1e2d45' } },
      axisTick:   { lineStyle: { color: '#1e2d45' } },
      axisLabel:  { color: '#475569', fontFamily: 'JetBrains Mono', fontSize: 10,
                    formatter: (v: number) => formatTime(v) },
      splitLine:  { lineStyle: { color: '#1e2d4520' } },
    },
    yAxis: {
      type: 'value',
      axisLine:   { lineStyle: { color: '#1e2d45' } },
      axisTick:   { show: false },
      axisLabel:  { color: '#475569', fontFamily: 'JetBrains Mono', fontSize: 10,
                    formatter: (v: number) => formatPrice(v) },
      splitLine:  { lineStyle: { color: '#1e2d4530', type: 'dashed' } },
    },
    series: series.map(s => ({
      name: s.symbol,
      type: 'line',
      data: s.points.map(p => [p.timestamp, p.value]),
      smooth: true,
      symbol: 'none',
      lineStyle: { color: s.color, width: 2 },
      itemStyle: { color: s.color },
      emphasis: { lineStyle: { width: 3 } },
    })),
  }
}

// ── Area chart options ─────────────────────────────────
export function buildAreaOptions(series: AssetSeries) {
  const color = series.color
  return {
    ...BASE,
    grid: { left: '2%', right: '2%', top: '5%', bottom: '15%', containLabel: true },
    xAxis: {
      type: 'time',
      boundaryGap: false,
      axisLine:  { lineStyle: { color: '#1e2d45' } },
      axisTick:  { show: false },
      axisLabel: { color: '#475569', fontFamily: 'JetBrains Mono', fontSize: 10,
                   formatter: (v: number) => formatTime(v) },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      position: 'right',
      axisLine:  { show: false },
      axisTick:  { show: false },
      axisLabel: { color: '#475569', fontFamily: 'JetBrains Mono', fontSize: 10,
                   formatter: (v: number) => formatPrice(v) },
      splitLine: { lineStyle: { color: '#1e2d4525', type: 'dashed' } },
    },
    series: [{
      name: series.symbol,
      type: 'line',
      data: series.points.map(p => [p.timestamp, p.value]),
      smooth: true,
      symbol: 'none',
      lineStyle: { color, width: 2 },
      areaStyle: {
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0,   color: color + '40' },
            { offset: 0.7, color: color + '10' },
            { offset: 1,   color: color + '00' },
          ],
        },
      },
    }],
  }
}

// ── Bar chart options ──────────────────────────────────
export function buildBarOptions(assets: AssetSeries[]) {
  return {
    ...BASE,
    grid: { left: '2%', right: '2%', top: '8%', bottom: '5%', containLabel: true },
    xAxis: {
      type: 'category',
      data: assets.map(a => a.symbol.split('/')[0]),
      axisLine:  { lineStyle: { color: '#1e2d45' } },
      axisTick:  { show: false },
      axisLabel: { color: '#94a3b8', fontFamily: 'JetBrains Mono', fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      axisLine:  { show: false },
      axisTick:  { show: false },
      axisLabel: { color: '#475569', fontFamily: 'JetBrains Mono', fontSize: 10,
                   formatter: (v: number) => v.toFixed(2) + '%' },
      splitLine: { lineStyle: { color: '#1e2d4530', type: 'dashed' } },
    },
    series: [{
      type: 'bar',
      data: assets.map(a => ({
        value: parseFloat(a.changePercent.toFixed(2)),
        itemStyle: {
          color: a.changePercent >= 0 ? '#a8ff3e' : '#ff3b5c',
          borderRadius: a.changePercent >= 0 ? [4, 4, 0, 0] : [0, 0, 4, 4],
        },
      })),
      barMaxWidth: 40,
    }],
  }
}

// ── Heatmap-style radar for asset correlation ──────────
export function buildRadarOptions(assets: AssetSeries[]) {
  return {
    ...BASE,
    radar: {
      indicator: [
        { name: 'Momentum', max: 100 },
        { name: 'Volume',   max: 100 },
        { name: 'Volatility', max: 100 },
        { name: 'Trend',    max: 100 },
        { name: 'Strength', max: 100 },
      ],
      axisLine:  { lineStyle: { color: '#1e2d45' } },
      splitLine: { lineStyle: { color: '#1e2d4540' } },
      splitArea: { areaStyle: { color: ['#0d142410', '#0d142420'] } },
      name:      { textStyle: { color: '#64748b', fontFamily: 'JetBrains Mono', fontSize: 10 } },
    },
    series: [{
      type: 'radar',
      data: assets.slice(0, 3).map(a => ({
        name: a.symbol,
        value: [
          Math.min(Math.abs(a.changePercent) * 20 + 40, 100),
          Math.min((a.volume / 5000000) * 100, 100),
          Math.min(Math.abs(a.points[a.points.length - 1]?.change / a.current * 10000), 100),
          a.changePercent >= 0 ? 60 + Math.random() * 40 : 20 + Math.random() * 30,
          50 + Math.random() * 50,
        ],
        areaStyle: { color: a.color + '30' },
        lineStyle: { color: a.color, width: 2 },
        itemStyle: { color: a.color },
      })),
    }],
  }
}
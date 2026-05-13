# PULSE — Real-Time Analytics Dashboard

A high-performance real-time data visualization platform built with Vue 3, TypeScript, Pinia, and ECharts. Simulates a live crypto/trading terminal with streaming price data, interactive charts, and a live event feed.

---

## Setup

```bash
npm install
npm run dev       # http://localhost:5173
npm run build
npm run preview
```

---

## Architecture

```
src/
├── types/          ← TypeScript interfaces for all data models
├── utils/
│   ├── generator.ts   ← Geometric Brownian Motion price simulator
│   └── formatters.ts  ← Price, time, volume formatters
├── stores/
│   └── dashboard.ts   ← Pinia store — single source of truth
├── composables/
│   ├── useThrottle.ts     ← Throttle/debounce + auto-cleanup interval
│   └── useChartOptions.ts ← Reusable ECharts option builders
└── components/
    ├── charts/
    │   ├── LineChart.vue   ← Multi-asset real-time line chart
    │   ├── AreaChart.vue   ← Single asset area chart with gradient fill
    │   ├── BarChart.vue    ← 24h performance bar chart
    │   └── RadarChart.vue  ← Asset strength radar (bonus)
    ├── widgets/
    │   ├── StatusBar.vue   ← Top bar with live clock and signal strength
    │   ├── AssetTicker.vue ← Scrolling live price ticker strip
    │   ├── MetricCard.vue  ← Animated KPI cards with sparklines
    │   ├── AssetDetail.vue ← OHLC detail panel
    │   └── ActivityFeed.vue ← Live event feed with severity and filtering
    └── controls/
        └── DashboardControls.vue ← Stream pause/resume, time range, speed
```

---

## State Management

Pinia store (`stores/dashboard.ts`) is the single source of truth:

- `assets` — `shallowRef<AssetSeries[]>` — shallow reactivity prevents deep Vue tracking on large price arrays
- `metrics` — `shallowRef<MetricCard[]>` — same approach
- `events` — `shallowRef<ActivityEvent[]>` — capped at 50 items
- Stream controlled by a single `setInterval` inside the store
- `cleanup()` called on `App.vue` unmount — prevents memory leaks

---

## Rendering Optimization

| Technique | Where | Why |
|---|---|---|
| `shallowRef` | Pinia store | Avoids deep Vue reactivity on large arrays |
| `animation: false` on ECharts | useChartOptions.ts | Prevents re-animation on every data update |
| `notMerge: false, lazyUpdate: true` | All chart components | Merges data diff instead of full re-render |
| `v-memo` on feed rows | ActivityFeed.vue | Skips re-render for already-rendered events |
| Circular buffer (max 200 points) | generator.ts | Prevents unbounded memory growth |
| `setInterval` with `onUnmounted` cleanup | All components | Prevents memory leaks and ghost timers |
| Throttled tick rate (configurable) | DashboardControls | User-controlled update frequency |

---

## Data Streaming Approach

Mocked streaming generator using **Geometric Brownian Motion** — the same mathematical model used in production financial simulators (Black-Scholes pricing). Each tick:

1. Applies a random shock: `price * exp(drift + sigma * random)`
2. Updates all 5 asset series
3. Pushes new point to circular buffer (max 200 — oldest dropped)
4. Generates random activity events with 40% probability
5. Updates metric cards with small random deltas

Tick rate is configurable: 0.5× (1600ms) → 4× (200ms)

---

## Trade-offs

- **Mocked streaming** over WebSockets — eliminates backend dependency, deterministic, always works offline
- **ECharts over D3** — better out-of-box performance for time-series, built-in canvas renderer
- **shallowRef over reactive** — trading Vue's deep observation for raw speed on large arrays
- **No virtualization on feed** — capped at 50 items so DOM count stays low
- **Canvas renderer** over SVG — significantly faster for continuously updating charts
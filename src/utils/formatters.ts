export function formatPrice(v: number): string {
  if (v >= 1000) return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  if (v >= 1)    return '$' + v.toFixed(4)
  return '$' + v.toFixed(6)
}

export function formatCompact(v: number): string {
  if (v >= 1_000_000_000) return '$' + (v / 1_000_000_000).toFixed(2) + 'B'
  if (v >= 1_000_000)     return '$' + (v / 1_000_000).toFixed(2) + 'M'
  if (v >= 1_000)         return '$' + (v / 1_000).toFixed(1) + 'K'
  return v.toFixed(2)
}

export function formatChange(v: number): string {
  return (v >= 0 ? '+' : '') + v.toFixed(2) + '%'
}

export function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  })
}

export function formatVolume(v: number): string {
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(2) + 'M'
  if (v >= 1_000)     return (v / 1_000).toFixed(1) + 'K'
  return v.toString()
}

export function timeAgo(ts: number): string {
  const diff = Date.now() - ts
  if (diff < 5000)   return 'just now'
  if (diff < 60000)  return Math.floor(diff / 1000) + 's ago'
  if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago'
  return Math.floor(diff / 3600000) + 'h ago'
}
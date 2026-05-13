import { ref, onUnmounted } from 'vue'

// Throttle: ensure fn is called at most once per `limit` ms
export function useThrottle<T extends (...args: unknown[]) => unknown>(
  fn: T, limit: number
): T {
  let lastCall = 0
  return ((...args: unknown[]) => {
    const now = Date.now()
    if (now - lastCall >= limit) {
      lastCall = now
      return fn(...args)
    }
  }) as T
}

// Auto-cleanup interval on unmount
export function useInterval(fn: () => void, ms: number) {
  const active = ref(true)
  const id = setInterval(() => { if (active.value) fn() }, ms)
  onUnmounted(() => { active.value = false; clearInterval(id) })
  return { active }
}
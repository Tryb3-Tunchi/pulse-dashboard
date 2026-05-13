<template>
  <div class="flex h-full flex-col">
    <!-- Feed header with filter -->
    <div class="flex items-center justify-between border-b border-border px-4 py-2.5">
      <div class="flex items-center gap-2">
        <span class="h-2 w-2 rounded-full bg-neon animate-pulse" />
        <span class="font-mono text-xs uppercase tracking-widest text-slate-400">Live Feed</span>
        <span class="rounded-full bg-neon/10 px-1.5 py-0.5 font-mono text-xs text-neon">
          {{ filtered.length }}
        </span>
      </div>
      <div class="flex gap-1">
        <button
          v-for="f in filters"
          :key="f.value"
          @click="activeFilter = f.value"
          class="rounded px-2 py-0.5 font-mono text-xs transition-colors"
          :class="activeFilter === f.value
            ? 'bg-neon/10 text-neon'
            : 'text-slate-500 hover:text-slate-300'"
        >
          {{ f.label }}
        </button>
      </div>
    </div>

    <!-- Feed list — v-memo prevents unnecessary re-renders -->
    <div class="flex-1 overflow-y-auto scrollbar-thin" ref="feedRef">
      <TransitionGroup name="feed" tag="div">
        <div
          v-for="evt in filtered"
          :key="evt.id"
          v-memo="[evt.id]"
          class="feed-item flex items-start gap-3 border-b border-border/40 px-4 py-3 transition-colors hover:bg-panel"
        >
          <!-- Severity dot -->
          <div class="mt-1 flex-shrink-0">
            <span class="block h-2 w-2 rounded-full" :style="{ background: severityColor(evt.severity) }" />
          </div>

          <!-- Content -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-0.5">
              <span
                class="rounded px-1.5 py-0.5 font-mono text-xs font-semibold uppercase"
                :style="{
                  color: severityColor(evt.severity),
                  background: severityColor(evt.severity) + '15'
                }"
              >{{ evt.type }}</span>
              <span class="font-mono text-xs text-slate-500">{{ evt.asset }}</span>
            </div>
            <p class="text-xs text-slate-300 leading-relaxed">{{ evt.message }}</p>
          </div>

          <!-- Time -->
          <span class="flex-shrink-0 font-mono text-xs text-slate-600">
            {{ timeAgo(evt.timestamp) }}
          </span>
        </div>
      </TransitionGroup>

      <div v-if="filtered.length === 0" class="flex flex-col items-center justify-center py-12 text-slate-600">
        <span class="font-mono text-xs">No events</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useDashboardStore } from '@/stores/dashboard'
import { timeAgo } from '@/utils/formatters'
import type { ActivityEvent } from '@/types'

const store = useDashboardStore()
const { events } = storeToRefs(store)
const feedRef = ref<HTMLElement | null>(null)
const activeFilter = ref<string>('all')

const filters = [
  { label: 'All',    value: 'all'    },
  { label: 'Alert',  value: 'alert'  },
  { label: 'Signal', value: 'signal' },
  { label: 'Trade',  value: 'trade'  },
]

const filtered = computed(() =>
  activeFilter.value === 'all'
    ? events.value
    : events.value.filter(e => e.type === activeFilter.value)
)

function severityColor(s: ActivityEvent['severity']): string {
  const map: Record<string, string> = {
    critical: '#ff3b5c',
    high:     '#ff6b35',
    medium:   '#ffb800',
    low:      '#38bdf8',
    info:     '#64748b',
  }
  return map[s] ?? '#64748b'
}
</script>

<style scoped>
.feed-enter-active { animation: slideInFeed 0.25s ease-out; }
.feed-leave-active { transition: opacity 0.2s; }
.feed-leave-to    { opacity: 0; }

@keyframes slideInFeed {
  from { transform: translateY(-8px); opacity: 0; }
  to   { transform: translateY(0);   opacity: 1; }
}

.scrollbar-thin::-webkit-scrollbar { width: 3px; }
.scrollbar-thin::-webkit-scrollbar-thumb { background: #1e2d45; border-radius: 2px; }
.scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
</style>
<template>
  <div class="chart-wrap w-full h-full">
    <v-chart
      :option="option"
      :update-options="updateOpts"
      autoresize
      class="w-full h-full"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts'
import {
  GridComponent, TooltipComponent,
  LegendComponent, DataZoomComponent,
} from 'echarts/components'
import type { AssetSeries } from '@/types'
import { buildLineOptions } from '@/composables/useChartOptions'

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent, LegendComponent, DataZoomComponent])

const props = defineProps<{ series: AssetSeries[] }>()

// notMerge: false = merge updates instead of full re-render → no flicker
const updateOpts = { notMerge: false, lazyUpdate: true }

const option = computed(() => buildLineOptions(props.series))
</script>
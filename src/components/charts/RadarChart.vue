<template>
  <v-chart
    :option="option"
    :update-options="updateOpts"
    autoresize
    class="w-full h-full"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { RadarChart } from 'echarts/charts'
import { RadarComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import type { AssetSeries } from '@/types'
import { buildRadarOptions } from '@/composables/useChartOptions'

use([CanvasRenderer, RadarChart, RadarComponent, TooltipComponent, LegendComponent])

const props  = defineProps<{ assets: AssetSeries[] }>()
const updateOpts = { notMerge: false, lazyUpdate: true }
const option = computed(() => buildRadarOptions(props.assets))
</script>
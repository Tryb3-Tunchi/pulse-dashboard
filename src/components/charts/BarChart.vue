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
import { BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import type { AssetSeries } from '@/types'
import { buildBarOptions } from '@/composables/useChartOptions'

use([CanvasRenderer, BarChart, GridComponent, TooltipComponent])

const props  = defineProps<{ assets: AssetSeries[] }>()
const updateOpts = { notMerge: false, lazyUpdate: true }
const option = computed(() => buildBarOptions(props.assets))
</script>
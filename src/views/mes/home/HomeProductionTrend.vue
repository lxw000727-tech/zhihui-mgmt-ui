<!-- 首页生产趋势图表 -->
<template>
  <el-card shadow="never" class="mes-card">
    <template #header>
      <div class="flex items-center justify-between flex-wrap gap-8px">
        <div>
          <div class="mes-card__title">生产趋势</div>
          <div class="mes-card__sub">产量 / 合格品 / 不良品走势</div>
        </div>
        <el-radio-group v-model="trendDays" size="small" @change="loadData">
          <el-radio-button :value="7">近 7 天</el-radio-button>
          <el-radio-button :value="30">近 30 天</el-radio-button>
        </el-radio-group>
      </div>
    </template>
    <Echart :options="trendChartOptions" :height="320" />
  </el-card>
</template>

<script lang="ts" setup>
import { EChartsOption } from 'echarts'
import { MesHomeStatisticsApi, MesHomeProductionTrendVO } from '@/api/mes/home'

defineOptions({ name: 'HomeProductionTrend' })

const trendDays = ref(7) // 当前选中的天数范围

/** 统一的图表视觉规范 */
const AXIS_LABEL = { color: '#94a3b8', fontSize: 11 }
const SPLIT_LINE = { lineStyle: { color: '#eef2f8', type: 'dashed' as const } }
const TOOLTIP_STYLE = {
  backgroundColor: 'rgba(255,255,255,0.97)',
  borderColor: '#e6ebf4',
  borderWidth: 1,
  padding: [10, 14] as [number, number],
  textStyle: { color: '#334155', fontSize: 12 },
  extraCssText: 'box-shadow: 0 12px 32px -12px rgba(16,24,40,.28); border-radius: 12px;'
}

const trendChartOptions = reactive<EChartsOption>({
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'line', lineStyle: { color: '#dbe6f7', width: 1 } },
    ...TOOLTIP_STYLE
  },
  legend: {
    data: ['产量', '合格品', '不良品'],
    bottom: 0,
    icon: 'circle',
    itemWidth: 8,
    itemHeight: 8,
    itemGap: 20,
    textStyle: { color: '#64748b', fontSize: 12 }
  },
  grid: { left: 12, right: 20, top: 24, bottom: 44, containLabel: true },
  xAxis: {
    type: 'category',
    data: [],
    boundaryGap: false,
    axisLine: { lineStyle: { color: '#e8eef6' } },
    axisTick: { show: false },
    axisLabel: AXIS_LABEL
  },
  yAxis: {
    type: 'value',
    minInterval: 1,
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: AXIS_LABEL,
    splitLine: SPLIT_LINE
  },
  series: [
    {
      name: '产量',
      type: 'line',
      smooth: 0.35,
      showSymbol: false,
      symbolSize: 6,
      data: [],
      lineStyle: { width: 2.5, color: '#3b82f6' },
      itemStyle: { color: '#3b82f6', borderWidth: 2, borderColor: '#fff' },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(59,130,246,0.24)' },
            { offset: 1, color: 'rgba(59,130,246,0)' }
          ]
        }
      }
    },
    {
      name: '合格品',
      type: 'line',
      smooth: 0.35,
      showSymbol: false,
      symbolSize: 6,
      data: [],
      lineStyle: { width: 2, color: '#10b981' },
      itemStyle: { color: '#10b981', borderWidth: 2, borderColor: '#fff' }
    },
    {
      name: '不良品',
      type: 'line',
      smooth: 0.35,
      showSymbol: false,
      symbolSize: 6,
      data: [],
      lineStyle: { width: 2, color: '#f43f5e', type: 'dashed' },
      itemStyle: { color: '#f43f5e', borderWidth: 2, borderColor: '#fff' }
    }
  ]
}) as EChartsOption // ECharts 图表配置（reactive 以支持动态更新数据）

/** 加载生产趋势数据并更新图表 */
const loadData = async () => {
  const data: MesHomeProductionTrendVO[] = await MesHomeStatisticsApi.getProductionTrend(
    trendDays.value
  )
  const dates = data.map((d) => d.date.substring(5))
  const quantities = data.map((d) => d.quantity)
  const qualified = data.map((d) => d.qualifiedQuantity)
  const unqualified = data.map((d) => d.unqualifiedQuantity)
  ;(trendChartOptions as any).xAxis.data = dates
  ;(trendChartOptions as any).series[0].data = quantities
  ;(trendChartOptions as any).series[1].data = qualified
  ;(trendChartOptions as any).series[2].data = unqualified
}

/** 组件挂载时自动加载数据 */
onMounted(() => {
  loadData()
})
</script>

<style lang="scss" scoped>
:deep(.el-radio-button__inner) {
  border-color: #e6ecf5;
  color: #64748b;
  font-size: 12px;
  box-shadow: none;
}

:deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
  background: #eff6ff;
  border-color: #bfdbfe;
  color: #2563eb;
  box-shadow: none;
  font-weight: 500;
}
</style>

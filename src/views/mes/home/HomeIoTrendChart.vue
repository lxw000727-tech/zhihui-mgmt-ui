<!-- 首页出入库趋势柱状图（近7天） -->
<template>
  <el-card shadow="never" class="mes-card">
    <template #header>
      <div class="flex items-center justify-between">
        <div>
          <div class="mes-card__title">出入库趋势</div>
          <div class="mes-card__sub">近 7 天库存流水（数量口径）</div>
        </div>
      </div>
    </template>
    <Echart :options="chartOptions" :height="280" />
  </el-card>
</template>

<script lang="ts" setup>
import { EChartsOption } from 'echarts'
import { MesHomeStatisticsApi, MesHomeIoTrendVO } from '@/api/mes/home'

defineOptions({ name: 'HomeIoTrendChart' })

const chartOptions = reactive<EChartsOption>({
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'shadow' },
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderColor: '#e6ebf4',
    borderWidth: 1,
    padding: [10, 14],
    textStyle: { color: '#334155', fontSize: 12 },
    extraCssText: 'box-shadow: 0 12px 32px -12px rgba(16,24,40,.28); border-radius: 12px;'
  },
  legend: {
    top: 0,
    icon: 'circle',
    itemWidth: 8,
    itemHeight: 8,
    itemGap: 18,
    textStyle: { color: '#64748b', fontSize: 12 }
  },
  grid: { left: 8, right: 8, top: 36, bottom: 0, containLabel: true },
  xAxis: {
    type: 'category',
    axisLine: { lineStyle: { color: '#e6ebf4' } },
    axisTick: { show: false },
    axisLabel: { color: '#9aa5b1', fontSize: 11 }
  },
  yAxis: {
    type: 'value',
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: '#9aa5b1', fontSize: 11 },
    splitLine: { lineStyle: { color: '#eef1f7', type: 'dashed' } }
  },
  series: [
    {
      name: '入库',
      type: 'bar',
      barWidth: 12,
      itemStyle: {
        borderRadius: [6, 6, 0, 0],
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: '#34d399' },
            { offset: 1, color: '#10b981' }
          ]
        }
      },
      data: []
    },
    {
      name: '出库',
      type: 'bar',
      barWidth: 12,
      itemStyle: {
        borderRadius: [6, 6, 0, 0],
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: '#fb923c' },
            { offset: 1, color: '#f97316' }
          ]
        }
      },
      data: []
    }
  ]
}) as EChartsOption

/** 加载出入库趋势数据 */
const loadData = async () => {
  const data: MesHomeIoTrendVO[] = await MesHomeStatisticsApi.getIoTrend(7)
  ;(chartOptions as any).xAxis.data = data.map((d) => d.date.slice(5)) // MM-dd
  ;(chartOptions as any).series[0].data = data.map((d) => d.inQuantity)
  ;(chartOptions as any).series[1].data = data.map((d) => d.outQuantity)
}

onMounted(() => {
  loadData()
})
</script>

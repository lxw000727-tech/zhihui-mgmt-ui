<!-- 首页库存数量 Top10 横向条形图 -->
<template>
  <el-card shadow="never" class="mes-card">
    <template #header>
      <div class="flex items-center justify-between">
        <div>
          <div class="mes-card__title">库存数量 Top10</div>
          <div class="mes-card__sub">按物料库存数量排名（数量口径）</div>
        </div>
      </div>
    </template>
    <Echart :options="chartOptions" :height="280" />
  </el-card>
</template>

<script lang="ts" setup>
import { EChartsOption } from 'echarts'
import { MesHomeStatisticsApi, MesHomeStockTopVO } from '@/api/mes/home'

defineOptions({ name: 'HomeStockTopChart' })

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
  grid: { left: 8, right: 40, top: 12, bottom: 0, containLabel: true },
  xAxis: {
    type: 'value',
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: '#9aa5b1', fontSize: 11 },
    splitLine: { lineStyle: { color: '#eef1f7', type: 'dashed' } }
  },
  yAxis: {
    type: 'category',
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: '#475569', fontSize: 11, width: 110, overflow: 'truncate' },
    data: []
  },
  series: [
    {
      name: '库存数量',
      type: 'bar',
      barWidth: 12,
      itemStyle: {
        borderRadius: [0, 6, 6, 0],
        color: {
          type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
          colorStops: [
            { offset: 0, color: '#a78bfa' },
            { offset: 1, color: '#8b5cf6' }
          ]
        }
      },
      label: { show: true, position: 'right', color: '#64748b', fontSize: 11 },
      data: []
    }
  ]
}) as EChartsOption

/** 加载库存 Top10（倒序排列，最多的在最上方） */
const loadData = async () => {
  const data: MesHomeStockTopVO[] = await MesHomeStatisticsApi.getStockTop10()
  const sorted = [...data].reverse()
  ;(chartOptions as any).yAxis.data = sorted.map((d) => `${d.itemName}`)
  ;(chartOptions as any).series[0].data = sorted.map((d) => d.quantity)
}

onMounted(() => {
  loadData()
})
</script>

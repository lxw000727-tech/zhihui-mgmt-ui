<!-- 首页质量检验汇总柱状图（IQC/IPQC/OQC/RQC 合格率） -->
<template>
  <el-card shadow="never" class="mes-card">
    <template #header>
      <div class="flex items-center justify-between">
        <div>
          <div class="mes-card__title">质量检验汇总</div>
          <div class="mes-card__sub">四级检验数量与合格率</div>
        </div>
      </div>
    </template>
    <Echart :options="chartOptions" :height="280" />
  </el-card>
</template>

<script lang="ts" setup>
import { EChartsOption } from 'echarts'
import { MesHomeStatisticsApi, MesHomeQualityVO } from '@/api/mes/home'

defineOptions({ name: 'HomeQualityChart' })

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
    axisLabel: { color: '#475569', fontSize: 12 }
  },
  yAxis: [
    {
      type: 'value',
      name: '数量',
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#9aa5b1', fontSize: 11 },
      splitLine: { lineStyle: { color: '#eef1f7', type: 'dashed' } }
    },
    {
      type: 'value',
      name: '合格率%',
      max: 100,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#9aa5b1', fontSize: 11 },
      splitLine: { show: false }
    }
  ],
  series: [
    {
      name: '检验数量',
      type: 'bar',
      barWidth: 26,
      itemStyle: {
        borderRadius: [7, 7, 0, 0],
        color: {
          type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: '#60a5fa' },
            { offset: 1, color: '#3b82f6' }
          ]
        }
      },
      data: []
    },
    {
      name: '合格率',
      type: 'line',
      yAxisIndex: 1,
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: { width: 2.5, color: '#10b981' },
      itemStyle: { color: '#10b981', borderColor: '#fff', borderWidth: 2 },
      label: { show: true, position: 'top', color: '#10b981', fontSize: 11, formatter: '{c}%' },
      data: []
    }
  ]
}) as EChartsOption

/** 加载质量检验汇总数据 */
const loadData = async () => {
  const data: MesHomeQualityVO[] = await MesHomeStatisticsApi.getQualitySummary()
  ;(chartOptions as any).xAxis.data = data.map((d) => d.typeName)
  ;(chartOptions as any).series[0].data = data.map((d) => d.checkQuantity)
  ;(chartOptions as any).series[1].data = data.map((d) => d.passRate)
}

onMounted(() => {
  loadData()
})
</script>

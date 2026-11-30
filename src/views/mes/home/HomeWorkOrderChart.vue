<!-- 首页工单状态分布饼图 -->
<template>
  <el-card shadow="never" class="mes-card">
    <template #header>
      <div class="flex items-center justify-between">
        <div>
          <div class="mes-card__title">工单状态分布</div>
          <div class="mes-card__sub">按当前全部工单统计</div>
        </div>
      </div>
    </template>
    <Echart :options="workOrderChartOptions" :height="280" />
  </el-card>
</template>

<script lang="ts" setup>
import { EChartsOption } from 'echarts'
import { MesHomeStatisticsApi, MesHomeWorkOrderStatusVO } from '@/api/mes/home'
import { MesProWorkOrderStatusEnum } from '@/views/mes/utils/constants'

defineOptions({ name: 'HomeWorkOrderChart' })

const statusColorMap: Record<number, string> = {
  [MesProWorkOrderStatusEnum.PREPARE]: '#94a3b8', // 草稿
  [MesProWorkOrderStatusEnum.CONFIRMED]: '#3b82f6', // 已确认
  [MesProWorkOrderStatusEnum.FINISHED]: '#10b981', // 已完成
  [MesProWorkOrderStatusEnum.CANCELED]: '#f43f5e' // 已取消
} // 工单状态对应的颜色映射

const totalCount = ref(0) // 工单总数，用于环形图中心展示

const workOrderChartOptions = reactive<EChartsOption>({
  tooltip: {
    trigger: 'item',
    formatter: '{b}: {c} ({d}%)',
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderColor: '#e6ebf4',
    borderWidth: 1,
    padding: [10, 14],
    textStyle: { color: '#334155', fontSize: 12 },
    extraCssText: 'box-shadow: 0 12px 32px -12px rgba(16,24,40,.28); border-radius: 12px;'
  },
  legend: {
    bottom: 0,
    type: 'scroll',
    icon: 'circle',
    itemWidth: 8,
    itemHeight: 8,
    itemGap: 18,
    textStyle: { color: '#64748b', fontSize: 12 }
  },
  title: {
    text: '0',
    subtext: '工单总数',
    left: 'center',
    top: '36%',
    textStyle: { fontSize: 26, fontWeight: 700, color: '#1f2733' },
    subtextStyle: { fontSize: 12, color: '#9aa5b1' }
  },
  series: [
    {
      type: 'pie',
      radius: ['58%', '78%'],
      center: ['50%', '44%'],
      avoidLabelOverlap: true,
      padAngle: 2,
      itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      labelLine: { show: false },
      emphasis: {
        scale: true,
        scaleSize: 6,
        itemStyle: { shadowBlur: 18, shadowColor: 'rgba(16,24,40,.16)' }
      },
      data: []
    }
  ]
}) as EChartsOption // ECharts 饼图配置

/** 加载工单状态分布数据并更新饼图 */
const loadData = async () => {
  const data: MesHomeWorkOrderStatusVO[] =
    await MesHomeStatisticsApi.getWorkOrderStatusDistribution()
  totalCount.value = data.reduce((sum, d) => sum + (d.count || 0), 0)
  ;(workOrderChartOptions as any).title.text = String(totalCount.value)
  ;(workOrderChartOptions as any).series[0].data = data.map((d) => ({
    name: d.statusName,
    value: d.count,
    itemStyle: { color: statusColorMap[d.status] || '#3b82f6' }
  }))
}

/** 组件挂载时自动加载数据 */
onMounted(() => {
  loadData()
})
</script>

<!--
  HomeKpiCards - 首页核心 KPI 汇总卡片
  以 4 列卡片形式展示关键生产指标：
  1. 生产工单 —— 进行中数量 / 待排产 / 已完成
  2. 今日产量 —— 今日产出件数，对比昨日
  3. 质量合格率 —— 合格品 / 不良品计算百分比
  4. 设备状态 —— 运行中 / 停机 / 维护中
-->
<template>
  <el-row :gutter="16" class="mb-16px">
    <el-col
      v-for="card in cards"
      :key="card.key"
      :xl="6"
      :lg="6"
      :md="12"
      :sm="12"
      :xs="24"
      class="mb-16px"
    >
      <div class="kpi" :class="`kpi--${card.key}`" @click="handleNavigate(card.routeName)">
        <div class="kpi__head">
          <span class="kpi__label">{{ card.label }}</span>
          <span class="kpi__icon">
            <Icon :icon="card.icon" :size="18" />
          </span>
        </div>

        <div class="kpi__value">
          <CountTo
            :end-val="card.value"
            :decimals="card.decimals || 0"
            :duration="1200"
            class="kpi__number"
          />
          <span class="kpi__unit">{{ card.unit }}</span>
        </div>

        <div class="kpi__foot">
          <span v-for="chip in card.chips" :key="chip.text" class="kpi__chip">
            <i v-if="chip.dot" class="kpi__chip-dot" :style="{ background: chip.dot }"></i>
            {{ chip.text }}
          </span>
        </div>

        <span class="kpi__accent"></span>
      </div>
    </el-col>
  </el-row>
</template>

<script lang="ts" setup>
import { MesHomeSummaryVO } from '@/api/mes/home'

defineOptions({ name: 'HomeKpiCards' })

const props = defineProps<{
  summary: MesHomeSummaryVO
}>()

const emit = defineEmits<{
  navigate: [name: string]
}>()

/** 是否有质量数据（合格品 + 不良品 > 0） */
const hasQualityData = computed(() => {
  return props.summary.todayQualifiedQuantity + props.summary.todayUnqualifiedQuantity > 0
})

/** 质量合格率 = 合格品 / (合格品 + 不良品) * 100，无数据时为 0 */
const qualityRate = computed(() => {
  const total = props.summary.todayQualifiedQuantity + props.summary.todayUnqualifiedQuantity
  if (total === 0) return 0
  return (props.summary.todayQualifiedQuantity / total) * 100
})

/** 四张 KPI 卡片的数据装配 */
type KpiChip = { text: string; dot?: string }
type KpiCard = {
  key: string
  label: string
  icon: string
  routeName: string
  value: number
  unit: string
  decimals?: number
  chips: KpiChip[]
}
const cards = computed<KpiCard[]>(() => [
  {
    key: 'production',
    label: '生产工单',
    icon: 'ep:document-copy',
    routeName: 'MesProWorkOrder',
    value: props.summary.workOrderActiveCount,
    unit: '进行中',
    chips: [
      { text: `待排产 ${props.summary.workOrderPrepareCount}` },
      { text: `已完成 ${props.summary.workOrderFinishedCount}` }
    ]
  },
  {
    key: 'output',
    label: '今日产量',
    icon: 'ep:trend-charts',
    routeName: 'MesProFeedback',
    value: props.summary.todayOutput,
    unit: '件',
    chips: [{ text: `昨日 ${props.summary.yesterdayOutput} 件` }]
  },
  {
    key: 'quality',
    label: '质量合格率',
    icon: 'ep:circle-check-filled',
    routeName: 'MesProFeedback',
    value: qualityRate.value,
    decimals: 1,
    unit: '%',
    chips: hasQualityData.value
      ? [
          { text: `合格 ${props.summary.todayQualifiedQuantity}`, dot: '#10b981' },
          { text: `不良 ${props.summary.todayUnqualifiedQuantity}`, dot: '#f43f5e' }
        ]
      : [{ text: '暂无质量数据' }]
  },
  {
    key: 'equipment',
    label: '设备状态',
    icon: 'ep:cpu',
    routeName: 'MesDvMachinery',
    value: props.summary.machineryProducing,
    unit: `/ ${props.summary.machineryTotal} 运行中`,
    chips: [
      { text: `停机 ${props.summary.machineryStop}`, dot: '#f43f5e' },
      { text: `维护 ${props.summary.machineryMaintenance}`, dot: '#f59e0b' }
    ]
  },
  {
    key: 'material',
    label: '物料种类',
    icon: 'ep:box',
    routeName: 'MesMdItem',
    value: props.summary.itemCount,
    unit: '种',
    chips: [{ text: '与ERP产品目录对齐' }]
  },
  {
    key: 'supplier',
    label: '合格供应商',
    icon: 'ep:office-building',
    routeName: 'ErpSupplier',
    value: props.summary.supplierCount,
    unit: '家',
    chips: [{ text: '采购部维护' }]
  },
  {
    key: 'customer',
    label: '合作客户',
    icon: 'ep:user',
    routeName: 'ErpCustomer',
    value: props.summary.customerCount,
    unit: '家',
    chips: [{ text: '销售部维护' }]
  },
  {
    key: 'order',
    label: '在途订单',
    icon: 'ep:promotion',
    routeName: 'ErpPurchaseOrder',
    value: props.summary.purchaseOrderCount,
    unit: '采购在途',
    chips: [{ text: `销售在途 ${props.summary.saleOrderCount}`, dot: '#3b82f6' }]
  }
])

/** 导航到目标页面，参数为路由 name */
const handleNavigate = (name: string) => {
  emit('navigate', name)
}
</script>

<style lang="scss" scoped>
.kpi {
  position: relative;
  height: 100%;
  padding: 18px 20px 16px;
  background: var(--mes-card, #fff);
  border: 1px solid var(--mes-border, #eef1f7);
  border-radius: var(--mes-radius, 16px);
  box-shadow: var(--mes-shadow, 0 1px 2px rgba(16, 24, 40, 0.04));
  cursor: pointer;
  overflow: hidden;
  transition:
    transform 0.25s ease,
    box-shadow 0.25s ease,
    border-color 0.25s ease;

  &:hover {
    transform: translateY(-3px);
    border-color: #dbe6f7;
    box-shadow: var(--mes-shadow-hover, 0 18px 36px -16px rgba(16, 24, 40, 0.22));
  }

  /* 主题色 */
  &--production {
    --accent: #3b82f6;
    --accent-soft: rgba(59, 130, 246, 0.1);
  }

  &--output {
    --accent: #10b981;
    --accent-soft: rgba(16, 185, 129, 0.1);
  }

  &--quality {
    --accent: #f59e0b;
    --accent-soft: rgba(245, 158, 11, 0.12);
  }

  &--equipment {
    --accent: #8b5cf6;
    --accent-soft: rgba(139, 92, 246, 0.1);
  }

  &--material {
    --accent: #14b8a6;
    --accent-soft: rgba(20, 184, 166, 0.1);
  }

  &--supplier {
    --accent: #f97316;
    --accent-soft: rgba(249, 115, 22, 0.1);
  }

  &--customer {
    --accent: #ec4899;
    --accent-soft: rgba(236, 72, 153, 0.1);
  }

  &--order {
    --accent: #0ea5e9;
    --accent-soft: rgba(14, 165, 233, 0.1);
  }

  &__accent {
    position: absolute;
    inset: 0 0 auto 0;
    height: 3px;
    background: linear-gradient(90deg, var(--accent), transparent 85%);
    opacity: 0.75;
  }

  &__head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
  }

  &__label {
    font-size: 13px;
    font-weight: 500;
    color: var(--mes-muted, #7b8794);
    letter-spacing: 0.2px;
  }

  &__icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 34px;
    border-radius: 11px;
    color: var(--accent);
    background: var(--accent-soft);
  }

  &__value {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin-top: 10px;
  }

  &__number {
    font-size: 30px;
    font-weight: 700;
    line-height: 1.1;
    color: var(--mes-text, #1f2733);
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.5px;
  }

  &__unit {
    font-size: 12.5px;
    color: var(--mes-faint, #9aa5b1);
  }

  &__foot {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 12px;
  }

  &__chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 9px;
    font-size: 11.5px;
    color: #64748b;
    background: #f6f8fc;
    border-radius: 999px;
    font-variant-numeric: tabular-nums;
  }

  &__chip-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
  }
}
</style>

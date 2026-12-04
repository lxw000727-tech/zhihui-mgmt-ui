<!--
  ⑩ 工作台（/workbench/home）
  设计：Apple 式极简，四张经营卡 + 出货趋势 + 今日待办 + 出货追踪时间线。
  数据：只消费既有接口（销售出库/发运单/采购订单）；无聚合接口的「库存预警」不展示，不造假数据。
  L132：每个区块先按权限判断，无权限不调用接口、不渲染卡片、不弹 403。
-->
<template>
  <div class="wb" v-loading="loading">
    <!-- 标题区 -->
    <header class="wb__header">
      <div>
        <h1 class="ap-page-title">工作台</h1>
        <p class="ap-page-sub">
          {{ greeting }}，{{ username }} · {{ today }} · 嘉兴拓普特种织物
        </p>
      </div>
      <div class="wb__header-side">
        <span class="wb__pill">
          <i class="wb__dot"></i>
          只读概览
        </span>
      </div>
    </header>

    <!-- 四张经营卡：无权限的卡不渲染 -->
    <el-row :gutter="24" class="wb__row">
      <el-col
        v-for="card in visibleCards"
        :key="card.key"
        :xl="6"
        :lg="6"
        :md="12"
        :sm="12"
        :xs="24"
        class="wb__col"
      >
        <div class="wb-kpi" @click="go(card.path)">
          <div class="wb-kpi__head">
            <span class="wb-kpi__label">{{ card.label }}</span>
            <Icon :icon="card.icon" :size="18" class="wb-kpi__icon" />
          </div>
          <div
            class="wb-kpi__value"
            :class="{
              'wb-kpi__value--money': card.key === 'receivable',
              'is-error': card.failed
            }"
          >
            {{ card.failed ? '—' : card.value }}
            <span v-if="!card.failed" class="wb-kpi__unit">{{ card.unit }}</span>
          </div>
          <div class="wb-kpi__sub">{{ card.failed ? '数据加载失败' : card.sub }}</div>
        </div>
      </el-col>
    </el-row>

    <!-- 趋势 + 今日待办 -->
    <el-row :gutter="24" class="wb__row">
      <el-col :xl="16" :lg="16" :md="24" :sm="24" :xs="24" class="wb__col">
        <section v-if="canSaleOut" class="wb-card">
          <div class="wb-card__head">
            <div>
              <div class="wb-card__title">出货趋势</div>
              <div class="wb-card__sub">近 14 天已审核出库金额</div>
            </div>
          </div>
          <el-empty
            v-if="loadErrors.saleOut"
            description="出货趋势加载失败"
            :image-size="60"
          />
          <Echart v-else :options="trendOptions" :height="300" />
        </section>
      </el-col>
      <el-col :xl="8" :lg="8" :md="24" :sm="24" :xs="24" class="wb__col">
        <section v-if="todoItems.length > 0" class="wb-card wb-card--fill">
          <div class="wb-card__head">
            <div>
              <div class="wb-card__title">今日待办</div>
              <div class="wb-card__sub">需要关注的经营事项</div>
            </div>
            <span class="wb-card__count">
              {{ todoTotal }}
              <span class="wb-card__count-unit">项</span>
            </span>
          </div>
          <ul class="wb-todo">
            <li v-for="item in todoItems" :key="item.key" class="wb-todo__item" @click="go(item.path)">
              <span class="wb-todo__label">{{ item.label }}</span>
              <span class="wb-todo__desc">{{ item.desc }}</span>
              <span class="wb-todo__value" :class="{ 'is-zero': !item.value }">{{ item.value }}</span>
            </li>
          </ul>
        </section>
      </el-col>
    </el-row>

    <!-- 出货追踪时间线 + 库存预警 -->
    <el-row :gutter="24" class="wb__row">
      <el-col :xl="canStockAlert ? 16 : 24" :lg="canStockAlert ? 16 : 24" :md="24" :sm="24" :xs="24" class="wb__col">
        <section v-if="canShipment" class="wb-card">
          <div class="wb-card__head">
            <div>
              <div class="wb-card__title">出货追踪</div>
              <div class="wb-card__sub">最近发运单的节点动态</div>
            </div>
            <el-button link type="primary" @click="go(ROUTE_PATH.SALE_SHIPMENT_LIST)">
              查看全部
            </el-button>
          </div>
          <div v-if="timelineEvents.length > 0" class="wb-timeline">
            <div v-for="event in timelineEvents" :key="event.key" class="wb-timeline__item">
              <span class="wb-timeline__dot" :class="`is-${event.tone}`"></span>
              <div class="wb-timeline__body">
                <div class="wb-timeline__title">
                  <span class="wb-timeline__no">{{ event.shipmentNo }}</span>
                  <span>{{ event.label }}</span>
                </div>
                <div class="wb-timeline__meta">
                  {{ formatDateTime(event.occurTime) }}
                  <template v-if="event.location"> · {{ event.location }}</template>
                </div>
              </div>
            </div>
          </div>
          <el-empty
            v-else
            :description="loadErrors.shipments ? '出货追踪加载失败' : '暂无发运节点记录'"
            :image-size="60"
          />
        </section>
      </el-col>

      <!-- 库存预警：按后端聚合契约展示；无权限不调用、不渲染 -->
      <el-col v-if="canStockAlert" :xl="8" :lg="8" :md="24" :sm="24" :xs="24" class="wb__col">
        <section class="wb-card wb-card--fill">
          <div class="wb-card__head">
            <div>
              <div class="wb-card__title">库存预警</div>
              <div class="wb-card__sub">低于安全库存的物料</div>
            </div>
            <span class="wb-card__count">
              {{ stockAlert.total }}
              <span class="wb-card__count-unit">项</span>
            </span>
          </div>
          <div v-if="stockAlert.items.length > 0" class="wb-alert-list">
            <div
              v-for="item in stockAlert.items"
              :key="item.itemId"
              class="wb-alert-item"
              @click="go(ROUTE_PATH.MES_MATERIAL_STOCK)"
            >
              <div class="wb-alert-item__main">
                <div class="wb-alert-item__name">{{ item.itemName }}</div>
                <div class="wb-alert-item__code">
                  {{ item.itemCode }} · 库存 {{ item.stockQuantity }} / 安全 {{ item.safetyStock }}
                </div>
              </div>
              <span class="wb-alert-item__badge">缺 {{ item.shortage }}</span>
            </div>
          </div>
          <el-empty
            v-else
            :description="loadErrors.stock ? '库存预警加载失败' : '暂无库存预警'"
            :image-size="60"
          />
          <div class="wb-alert__foot">
            <el-button link type="primary" @click="go(ROUTE_PATH.MES_MATERIAL_STOCK)">
              查看全部
            </el-button>
          </div>
        </section>
      </el-col>
    </el-row>

    <el-empty
      v-if="!loading && !hasAnyPermission"
      description="当前账号暂无可展示的经营数据"
      :image-size="80"
    />
  </div>
</template>

<script lang="ts" setup>
import type { EChartsOption } from 'echarts'
import { useRouter } from 'vue-router'
import { formatTime } from '@/utils'
import { ROUTE_PATH } from '@/router/pathConstants'
import { checkPermi } from '@/utils/permission'
import { useUserStore } from '@/store/modules/user'
import {
  WorkbenchApi,
  WorkbenchPurchaseOrderVO,
  WorkbenchSaleOutVO,
  WorkbenchShipmentVO
} from '@/api/erp/home'
import {
  WmMaterialStockApi,
  WmMaterialStockAlertVO
} from '@/api/mes/wm/materialstock'

defineOptions({ name: 'ErpHome' })

const router = useRouter()
const userStore = useUserStore()

const loading = ref(true)
const username = computed(
  () => (userStore.user as { username?: string }).username || userStore.user.nickname || ''
)
const today = formatTime(new Date(), 'yyyy-MM-dd')
const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 6) return '夜深了'
  if (h < 9) return '早上好'
  if (h < 12) return '上午好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
})

/* ===== L132：权限前置判断（无权限不调用接口、不渲染） ===== */
const canSaleOut = checkPermi(['erp:sale-out:query'])
const canShipment = checkPermi(['erp:sale-shipment:query'])
const canPurchase = checkPermi(['erp:purchase-order:query'])
const canStockAlert = checkPermi(['mes:wm-material-stock:query'])
const hasAnyPermission = canSaleOut || canShipment || canPurchase || canStockAlert

const saleOuts = ref<WorkbenchSaleOutVO[]>([])
const shipments = ref<WorkbenchShipmentVO[]>([])
const purchaseOrders = ref<WorkbenchPurchaseOrderVO[]>([])
const stockAlert = ref<{ total: number; items: WmMaterialStockAlertVO[] }>({ total: 0, items: [] })
/** 各数据源独立失败标记：单源失败只影响对应卡片 */
const loadErrors = reactive({
  saleOut: false,
  shipments: false,
  purchase: false,
  stock: false
})

const nz = (v: any) => Number(v || 0)
const formatMoney = (v: number) =>
  Number(v || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const formatCount = (v: number) =>
  Number(v || 0).toLocaleString('zh-CN', { maximumFractionDigits: 2 })
const formatDateTime = (v: number) => (v ? formatTime(new Date(v), 'yyyy-MM-dd HH:mm') : '-')

/* ===== 待发运：已审核出库单中尚无有效发运单，或发运单均未确认发运（状态 < 2） ===== */
const pendingShipment = computed(() => {
  if (!canSaleOut || !canShipment) return { count: 0, quantity: 0 }
  const statusByOut = new Map<string, number[]>()
  shipments.value.forEach((s) => {
    if (s.status === 4) return // 已取消不计
    const key = String(s.outId)
    const list = statusByOut.get(key) || []
    list.push(s.status)
    statusByOut.set(key, list)
  })
  let count = 0
  let quantity = 0
  saleOuts.value.forEach((row) => {
    const statuses = statusByOut.get(String(row.id)) || []
    const shipped = statuses.some((status) => status >= 2)
    if (!shipped) {
      count++
      quantity += nz(row.totalCount)
    }
  })
  return { count, quantity }
})

/* ===== 待签收：运输中（status=2）且未完成签收的发运单 ===== */
const pendingSign = computed(() => {
  if (!canShipment) return { count: 0, quantity: 0 }
  const list = shipments.value.filter((s) => s.status === 2)
  return {
    count: list.length,
    quantity: list.reduce((sum, s) => sum + nz(s.totalCount), 0)
  }
})

/* ===== 采购在途：已审核采购订单的未入库未退货数量 ===== */
const purchaseTransit = computed(() => {
  if (!canPurchase) return 0
  return purchaseOrders.value.reduce((sum, order) => {
    const remain = nz(order.totalCount) - nz(order.inCount) - nz(order.returnCount)
    return sum + Math.max(0, remain)
  }, 0)
})

/* ===== 应收账款：已审核出库单的未收金额 ===== */
const receivable = computed(() => {
  if (!canSaleOut) return 0
  return saleOuts.value.reduce((sum, row) => {
    return sum + Math.max(0, nz(row.totalPrice) - nz(row.receiptPrice))
  }, 0)
})

const visibleCards = computed(() =>
  [
    {
      key: 'pending-shipment',
      label: '待发运',
      icon: 'ep:van',
      path: ROUTE_PATH.SALE_OUT_LIST,
      visible: canSaleOut && canShipment,
      failed: loadErrors.saleOut || loadErrors.shipments,
      value: pendingShipment.value.count,
      unit: '单',
      sub: `待发运数量 ${formatCount(pendingShipment.value.quantity)} 件`
    },
    {
      key: 'pending-sign',
      label: '待签收',
      icon: 'ep:edit-pen',
      path: ROUTE_PATH.SALE_SHIPMENT_LIST,
      visible: canShipment,
      failed: loadErrors.shipments,
      value: pendingSign.value.count,
      unit: '单',
      sub: `在途数量 ${formatCount(pendingSign.value.quantity)} 件`
    },
    {
      key: 'purchase-transit',
      label: '采购在途',
      icon: 'ep:box',
      path: ROUTE_PATH.PURCHASE_ORDER_LIST,
      visible: canPurchase,
      failed: loadErrors.purchase,
      value: formatCount(purchaseTransit.value),
      unit: '件',
      sub: '已审核采购订单未入库量'
    },
    {
      key: 'receivable',
      label: '应收账款',
      icon: 'ep:wallet',
      path: ROUTE_PATH.FINANCE_RECEIPT_LIST,
      visible: canSaleOut,
      failed: loadErrors.saleOut,
      value: `¥${formatMoney(receivable.value)}`,
      unit: '',
      sub: '已审核出库单未收金额'
    }
  ].filter((card) => card.visible)
)

/* ===== 出货趋势：近 14 天出库金额 ===== */
const trendSeries = computed(() => {
  const days = 14
  const points: { label: string; value: number }[] = []
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const index = new Map<string, number>()
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000)
    const key = formatTime(d, 'yyyy-MM-dd')
    index.set(key, points.length)
    points.push({ label: key.slice(5), value: 0 })
  }
  saleOuts.value.forEach((row) => {
    if (!row.outTime) return
    const key = formatTime(new Date(row.outTime), 'yyyy-MM-dd')
    const idx = index.get(key)
    if (idx !== undefined) {
      points[idx].value += nz(row.totalPrice)
    }
  })
  return points
})

/** 读取全局设计令牌（ECharts 画布无法直接使用 CSS 变量） */
const cssVar = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim()

const trendOptions = computed<EChartsOption>(() => {
  const cardBg = cssVar('--ap-bg-card')
  const border = cssVar('--ap-border')
  const textPrimary = cssVar('--el-text-color-primary')
  const textSecondary = cssVar('--el-text-color-secondary')
  const borderSoft = cssVar('--ap-border-soft')
  const primary = cssVar('--ap-color-primary')
  return {
    tooltip: {
      trigger: 'axis',
      backgroundColor: cardBg,
      borderColor: border,
      borderWidth: 1,
      padding: [8, 12],
      textStyle: { color: textPrimary, fontSize: 12 },
      valueFormatter: (value: any) => `¥ ${formatMoney(Number(value))}`
    },
    grid: { left: 8, right: 16, top: 24, bottom: 8, containLabel: true },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: trendSeries.value.map((p) => p.label),
      axisLine: { lineStyle: { color: border } },
      axisTick: { show: false },
      axisLabel: { color: textSecondary, fontSize: 11 }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: textSecondary, fontSize: 11 },
      splitLine: { lineStyle: { color: borderSoft, type: 'solid' } }
    },
    series: [
      {
        name: '出货金额',
        type: 'line',
        smooth: 0.2,
        showSymbol: false,
        data: trendSeries.value.map((p) => p.value),
        lineStyle: { width: 1.5, color: primary },
        itemStyle: { color: primary }
      }
    ]
  } as EChartsOption
})

/* ===== 今日待办：复用已拉取数据，按权限展示 ===== */
const todoItems = computed(() => {
  const items: { key: string; label: string; desc: string; value: number; path: string }[] = []
  if (canSaleOut && canShipment) {
    items.push({
      key: 'ship',
      label: '待发运',
      desc: '已审核出库单尚未发运',
      value: pendingShipment.value.count,
      path: ROUTE_PATH.SALE_OUT_LIST
    })
  }
  if (canShipment) {
    items.push({
      key: 'sign',
      label: '待签收',
      desc: '运输中未完成签收',
      value: pendingSign.value.count,
      path: ROUTE_PATH.SALE_SHIPMENT_LIST
    })
  }
  if (canPurchase) {
    items.push({
      key: 'transit',
      label: '采购在途',
      desc: '已审核采购订单未入库量',
      value: Math.round(purchaseTransit.value),
      path: ROUTE_PATH.PURCHASE_ORDER_LIST
    })
  }
  return items
})
const todoTotal = computed(() => todoItems.value.filter((item) => item.value > 0).length)

/* ===== 出货追踪：最近发运单 + 节点时间线 ===== */
const NODE_LABELS: Record<number, string> = {
  0: '待发运',
  1: '已装车',
  2: '运输中',
  3: '已到达',
  4: '已签收',
  5: '部分签收',
  6: '拒收'
}
const timelineEvents = ref<
  { key: string; shipmentNo: string; label: string; occurTime: number; location: string | null; tone: string }[]
>([])

const loadTimeline = async () => {
  if (!canShipment) return
  const recent = [...shipments.value]
    .sort((a, b) => nz(b.createTime) - nz(a.createTime))
    .slice(0, 6)
  const all: typeof timelineEvents.value = []
  await Promise.all(
    recent.map(async (shipment) => {
      try {
        const nodes = await WorkbenchApi.getShipmentTimeline(shipment.id)
        ;(nodes || []).forEach((node) => {
          all.push({
            key: `${shipment.id}-${node.id}`,
            shipmentNo: shipment.no,
            label: NODE_LABELS[node.nodeStatus] || `节点${node.nodeStatus}`,
            occurTime: node.occurTime,
            location: node.location,
            tone: node.nodeStatus === 6 ? 'danger' : node.nodeStatus === 4 ? 'done' : 'active'
          })
        })
      } catch {
        // 单张发运单时间线失败不影响其他卡片
      }
    })
  )
  timelineEvents.value = all.sort((a, b) => nz(b.occurTime) - nz(a.occurTime)).slice(0, 10)
}

const loadData = async () => {
  loading.value = true
  Object.assign(loadErrors, { saleOut: false, shipments: false, purchase: false, stock: false })
  const labels: Record<keyof typeof loadErrors, string> = {
    saleOut: '销售出库',
    shipments: '发运单',
    purchase: '采购订单',
    stock: '库存预警'
  }
  try {
    const tasks: { key: keyof typeof loadErrors; run: () => Promise<void> }[] = []
    if (canSaleOut) {
      tasks.push({
        key: 'saleOut',
        run: () =>
          WorkbenchApi.getAllSaleOuts().then((rows) => {
            saleOuts.value = rows
          })
      })
    }
    if (canShipment) {
      tasks.push({
        key: 'shipments',
        run: () =>
          WorkbenchApi.getAllShipments().then((rows) => {
            shipments.value = rows
          })
      })
    }
    if (canPurchase) {
      tasks.push({
        key: 'purchase',
        run: () =>
          WorkbenchApi.getAllPurchaseOrders().then((rows) => {
            purchaseOrders.value = rows
          })
      })
    }
    if (canStockAlert) {
      tasks.push({
        key: 'stock',
        run: () =>
          WmMaterialStockApi.getMaterialStockAlertList().then((data) => {
            stockAlert.value = { total: Number(data?.total || 0), items: data?.items || [] }
          })
      })
    }
    // 逐源 settled：单源失败只标记对应卡片，不拖垮整页
    const results = await Promise.allSettled(tasks.map((task) => task.run()))
    results.forEach((result, index) => {
      const key = tasks[index].key
      if (result.status === 'rejected') {
        loadErrors[key] = true
        console.warn(`[工作台] ${labels[key]}数据加载失败`, result.reason)
      }
    })
    if (canShipment && !loadErrors.shipments) {
      await loadTimeline()
    }
  } finally {
    loading.value = false
  }
}

const go = (path: string) => router.push(path)

onMounted(loadData)
</script>

<style lang="scss" scoped>
.wb {
  padding: var(--ap-gap);
  background: var(--ap-bg-page);
  min-height: 100%;

  &__header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--ap-gap);
    margin-bottom: var(--ap-gap);
  }

  &__header-side {
    flex: none;
  }

  &__pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    padding: 0 12px;
    border-radius: var(--ap-radius-pill);
    background: var(--ap-bg-card);
    border: 1px solid var(--ap-border);
    color: var(--el-text-color-secondary);
    font-size: 12px;
  }

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--ap-color-primary);
  }

  &__row {
    margin-bottom: 0;
  }

  &__col {
    margin-bottom: var(--ap-gap);
  }
}

.wb-kpi {
  height: 100%;
  padding: 22px 24px;
  background: var(--ap-bg-card);
  border: 0;
  border-radius: var(--ap-radius-card);
  box-shadow: var(--ap-shadow-card);
  cursor: pointer;
  transition:
    box-shadow 0.2s ease,
    transform 0.2s ease;

  &:hover {
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.08);
    transform: translateY(-1px);
  }

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__label {
    font-size: 14px;
    color: var(--el-text-color-secondary);
  }

  &__icon {
    color: var(--ap-color-primary);
  }

  &__value {
    margin-top: 14px;
    font-family: var(--ap-font-family);
    font-size: 34px;
    line-height: 1.1;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--el-text-color-primary);
    font-variant-numeric: tabular-nums;

    &--money {
      font-size: 28px;
      white-space: nowrap;
    }

    &.is-error {
      color: var(--el-color-danger);
    }
  }

  &__unit {
    margin-left: 6px;
    font-size: 13px;
    font-weight: 400;
    color: var(--el-text-color-secondary);
  }

  &__sub {
    margin-top: 10px;
    font-size: 12.5px;
    color: var(--el-text-color-secondary);
  }
}

.wb-card {
  height: 100%;
  padding: 20px 24px 16px;
  background: var(--ap-bg-card);
  border: 0;
  border-radius: var(--ap-radius-card);
  box-shadow: var(--ap-shadow-card);

  &--fill {
    display: flex;
    flex-direction: column;
  }

  &__head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 12px;
  }

  &__title {
    font-size: 16px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  &__sub {
    margin-top: 4px;
    font-size: 12.5px;
    color: var(--el-text-color-secondary);
  }

  &__count {
    font-size: 22px;
    font-weight: 600;
    color: var(--ap-color-primary);
    font-variant-numeric: tabular-nums;
  }

  &__count-unit {
    margin-left: 2px;
    font-size: 12px;
    font-weight: 400;
    color: var(--el-text-color-secondary);
  }
}

.wb-todo {
  list-style: none;
  margin: 0;
  padding: 0;

  &__item {
    display: grid;
    grid-template-columns: 88px 1fr auto;
    align-items: center;
    gap: 12px;
    padding: 14px 0;
    border-bottom: 1px solid var(--ap-border-soft);
    cursor: pointer;

    &:last-child {
      border-bottom: none;
    }
  }

  &__label {
    font-size: 14px;
    color: var(--el-text-color-primary);
  }

  &__desc {
    font-size: 12.5px;
    color: var(--el-text-color-secondary);
  }

  &__value {
    font-size: 20px;
    font-weight: 600;
    color: var(--ap-color-primary);
    font-variant-numeric: tabular-nums;

    &.is-zero {
      color: var(--el-text-color-placeholder);
    }
  }
}

.wb-alert-list {
  flex: 1;
  min-height: 0;
  overflow: auto;

  &__item,
  .wb-alert-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 0;
    border-bottom: 1px solid var(--ap-border-soft);
    cursor: pointer;

    &:last-child {
      border-bottom: none;
    }
  }

  .wb-alert-item__main {
    min-width: 0;
  }

  .wb-alert-item__name {
    font-size: 14px;
    color: var(--el-text-color-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .wb-alert-item__code {
    margin-top: 3px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    font-variant-numeric: tabular-nums;
  }

  .wb-alert-item__badge {
    flex: none;
    padding: 2px 8px;
    border-radius: var(--ap-radius-pill);
    font-size: 12px;
    color: var(--ap-color-danger);
    background: var(--ap-color-danger-bg);
    font-variant-numeric: tabular-nums;
  }
}

.wb-alert__foot {
  margin-top: 8px;
  text-align: right;
}

.wb-timeline {
  padding-top: 4px;

  &__item {
    position: relative;
    display: flex;
    gap: 14px;
    padding: 0 0 18px 0;

    &:last-child {
      padding-bottom: 0;
    }

    &::before {
      content: '';
      position: absolute;
      left: 4px;
      top: 14px;
      bottom: 0;
      width: 1px;
      background: var(--ap-border);
    }

    &:last-child::before {
      display: none;
    }
  }

  &__dot {
    position: relative;
    z-index: 1;
    flex: none;
    width: 9px;
    height: 9px;
    margin-top: 5px;
    border-radius: 50%;
    background: var(--ap-color-info);

    &.is-active {
      background: var(--ap-color-primary);
    }

    &.is-done {
      background: var(--ap-color-success);
    }

    &.is-danger {
      background: var(--ap-color-danger);
    }
  }

  &__body {
    min-width: 0;
  }

  &__title {
    display: flex;
    align-items: baseline;
    gap: 10px;
    font-size: 14px;
    color: var(--el-text-color-primary);
  }

  &__no {
    font-weight: 500;
    font-variant-numeric: tabular-nums;
  }

  &__meta {
    margin-top: 3px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
}

@media (max-width: 768px) {
  .wb {
    padding: 16px;
  }

  .wb__header {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
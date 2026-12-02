<template>
  <div class="mes-home">
    <!-- 欢迎条 -->
    <div class="hero">
      <div class="hero__main">
        <el-avatar :src="avatar" :size="52" class="hero__avatar">
          <img src="@/assets/imgs/avatar.gif" alt="" />
        </el-avatar>
        <div class="hero__text">
          <div class="hero__title">
            {{ greeting }}，<span class="hero__name">{{ username }}</span>
          </div>
          <div class="hero__sub">{{ today }} · 嘉兴拓普特种织物 · 汽车内饰织物事业部</div>
        </div>
      </div>
      <div v-if="canMesHome" class="hero__side">
        <div class="hero__pill">
          <span class="dot dot--blue"></span>在制工单
          <b>{{ summary.workOrderActiveCount }}</b> 张
        </div>
        <div class="hero__pill">
          <span class="dot dot--green"></span>今日产出
          <b>{{ summary.todayOutput }}</b> 件
        </div>
      </div>
    </div>

    <!-- L132：无 mes:home:query 权限时，不调用统计接口、不渲染统计区块 -->
    <template v-if="canMesHome">
      <!-- Row 1: 核心 KPI -->
      <HomeKpiCards :summary="summary" @navigate="handleNavigate" />

      <!-- Row 2: 生产趋势 + 待办异常 -->
      <el-row :gutter="16">
        <el-col :xl="16" :lg="16" :md="24" :sm="24" :xs="24" class="mb-16px">
          <HomeProductionTrend />
        </el-col>
        <el-col :xl="8" :lg="8" :md="24" :sm="24" :xs="24" class="mb-16px">
          <HomeAlertPanel :summary="summary" @navigate="handleNavigate" />
        </el-col>
      </el-row>

    <!-- Row 3: 车间工单分布 + 质量检验汇总 -->
    <el-row :gutter="16">
      <el-col :xl="12" :lg="12" :md="24" :sm="24" :xs="24" class="mb-16px">
        <HomeWorkshopChart />
      </el-col>
      <el-col :xl="12" :lg="12" :md="24" :sm="24" :xs="24" class="mb-16px">
        <HomeQualityChart />
      </el-col>
    </el-row>

    <!-- Row 4: 出入库趋势 + 库存Top10 -->
      <el-row :gutter="16">
        <el-col :xl="12" :lg="12" :md="24" :sm="24" :xs="24" class="mb-16px">
          <HomeIoTrendChart />
        </el-col>
        <el-col :xl="12" :lg="12" :md="24" :sm="24" :xs="24" class="mb-16px">
          <HomeStockTopChart />
        </el-col>
      </el-row>
    </template>

    <!-- Row 5: 工单状态环形（需权限） + 快捷入口（始终可用） -->
    <el-row :gutter="16">
      <el-col
        v-if="canMesHome"
        :xl="12"
        :lg="12"
        :md="24"
        :sm="24"
        :xs="24"
        class="mb-16px"
      >
        <HomeWorkOrderChart />
      </el-col>
      <el-col :xl="canMesHome ? 12 : 24" :lg="canMesHome ? 12 : 24" :md="24" :sm="24" :xs="24" class="mb-16px">
        <HomeShortcuts @navigate="handleNavigate" />
      </el-col>
    </el-row>
  </div>
</template>

<script lang="ts" setup>
import { useRouter } from 'vue-router'
import { formatTime } from '@/utils'
import { checkPermi } from '@/utils/permission'
import { useUserStore } from '@/store/modules/user'
import { MesHomeStatisticsApi, MesHomeSummaryVO } from '@/api/mes/home'
import HomeKpiCards from './HomeKpiCards.vue'
import HomeAlertPanel from './HomeAlertPanel.vue'
import HomeProductionTrend from './HomeProductionTrend.vue'
import HomeWorkshopChart from './HomeWorkshopChart.vue'
import HomeQualityChart from './HomeQualityChart.vue'
import HomeIoTrendChart from './HomeIoTrendChart.vue'
import HomeStockTopChart from './HomeStockTopChart.vue'
import HomeWorkOrderChart from './HomeWorkOrderChart.vue'
import HomeShortcuts from './HomeShortcuts.vue'

defineOptions({ name: 'MesHome' })

const router = useRouter()
const userStore = useUserStore()

const avatar = computed(() => userStore.user.avatar || '')
const username = computed(
  () => (userStore.user as { username?: string }).username || userStore.user.nickname || ''
)
const today = formatTime(new Date(), 'yyyy-MM-dd')
// 按登录时间给问候语
const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 6) return '夜深了'
  if (h < 9) return '早上好'
  if (h < 12) return '上午好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
})

const summary = ref<MesHomeSummaryVO>({
  workOrderActiveCount: 0,
  workOrderPrepareCount: 0,
  workOrderFinishedCount: 0,
  todayOutput: 0,
  yesterdayOutput: 0,
  todayQualifiedQuantity: 0,
  todayUnqualifiedQuantity: 0,
  machineryTotal: 0,
  machineryProducing: 0,
  machineryStop: 0,
  machineryMaintenance: 0,
  andonActiveCount: 0,
  repairActiveCount: 0,
  itemCount: 0,
  supplierCount: 0,
  customerCount: 0,
  purchaseOrderCount: 0,
  saleOrderCount: 0
}) // 数据

const handleNavigate = (name: string) => {
  router.push({ name })
}

// L132：统计接口需要 mes:home:query；无权限时不调用（避免业务账号落地 /index 时弹 403）
const canMesHome = checkPermi(['mes:home:query'])

onMounted(async () => {
  if (!canMesHome) {
    return
  }
  summary.value = await MesHomeStatisticsApi.getHomeSummary()
})
</script>

<style lang="scss">
/* ===== MES 首页：沿用全站 Apple 设计令牌（⑩），不再定义页面级色值 ===== */
.mes-home {
  --mes-bg: var(--ap-bg-page);
  --mes-card: var(--ap-bg-card);
  --mes-border: var(--ap-border);
  --mes-radius: var(--ap-radius-card);
  --mes-text: var(--el-text-color-primary);
  --mes-muted: var(--el-text-color-secondary);
  --mes-faint: var(--el-text-color-secondary);
  --mes-shadow: var(--el-box-shadow-light);
  --mes-shadow-hover: var(--el-box-shadow-light);

  min-height: calc(100% + var(--app-content-padding, 20px) * 2);
  margin: calc(-1 * var(--app-content-padding, 20px));
  padding: var(--app-content-padding, 20px) var(--app-content-padding, 20px) 24px;
  background: var(--ap-bg-page);
  color: var(--mes-text);

  /* 统一卡片外观 */
  .mes-card {
    height: 100%;
    background: var(--mes-card);
    border: 1px solid var(--mes-border);
    border-radius: var(--mes-radius);
    box-shadow: var(--mes-shadow);
    transition:
      box-shadow 0.25s ease,
      transform 0.25s ease;

    .el-card__header {
      padding: 16px 20px 0;
      border-bottom: none;
    }

    .el-card__body {
      padding: 16px 20px 20px;
    }
  }

  /* 卡片标题：单色短线替代渐变 */
  .mes-card__title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 15px;
    font-weight: 600;
    color: var(--mes-text);

    &::before {
      content: '';
      width: 3px;
      height: 14px;
      border-radius: 2px;
      background: var(--ap-color-primary);
    }
  }

  .mes-card__sub {
    margin-top: 2px;
    font-size: 12px;
    color: var(--mes-faint);
    font-weight: 400;
  }

  /* 顶部欢迎条：白色卡片 + 发丝线，无渐变背景 */
  .hero {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 16px;
    padding: 20px 24px;
    border: 1px solid var(--ap-border);
    border-radius: var(--ap-radius-card);
    background: var(--ap-bg-card);
    box-shadow: var(--el-box-shadow-light);
  }

  .hero__main {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .hero__avatar {
    box-shadow: 0 0 0 1px var(--ap-border);
  }

  .hero__title {
    font-size: 19px;
    font-weight: 600;
    letter-spacing: 0.2px;
  }

  .hero__name {
    color: var(--ap-color-primary);
  }

  .hero__sub {
    margin-top: 6px;
    font-size: 12.5px;
    color: var(--mes-muted);
  }

  .hero__side {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }

  .hero__pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    font-size: 12.5px;
    color: var(--el-text-color-secondary);
    background: var(--ap-bg-card);
    border: 1px solid var(--ap-border);
    border-radius: var(--ap-radius-pill);

    b {
      font-size: 14px;
      font-variant-numeric: tabular-nums;
      color: var(--mes-text);
    }
  }

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    display: inline-block;

    &--blue {
      background: var(--ap-color-primary);
    }

    &--green {
      background: var(--ap-color-success);
    }
  }
}

@media (max-width: 768px) {
  .mes-home {
    padding: 14px;
  }
}
</style>

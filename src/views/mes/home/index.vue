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
      <div class="hero__side">
        <div class="hero__pill">
          <span class="dot dot--blue" />在制工单
          <b>{{ summary.workOrderActiveCount }}</b> 张
        </div>
        <div class="hero__pill">
          <span class="dot dot--green" />今日产出
          <b>{{ summary.todayOutput }}</b> 件
        </div>
      </div>
    </div>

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

    <!-- Row 5: 工单状态环形 + 快捷入口 -->
    <el-row :gutter="16">
      <el-col :xl="12" :lg="12" :md="24" :sm="24" :xs="24" class="mb-16px">
        <HomeWorkOrderChart />
      </el-col>
      <el-col :xl="12" :lg="12" :md="24" :sm="24" :xs="24" class="mb-16px">
        <HomeShortcuts @navigate="handleNavigate" />
      </el-col>
    </el-row>
  </div>
</template>

<script lang="ts" setup>
import { useRouter } from 'vue-router'
import { formatTime } from '@/utils'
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
const username = computed(() => userStore.user.username || userStore.user.nickname || '')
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
  repairActiveCount: 0
}) // 数据

const handleNavigate = (name: string) => {
  router.push({ name })
}

onMounted(async () => {
  summary.value = await MesHomeStatisticsApi.getHomeSummary()
})
</script>

<style lang="scss">
/* ===== MES 首页统一设计变量（子组件继承） ===== */
.mes-home {
  --mes-bg: #f4f6fb;
  --mes-card: #ffffff;
  --mes-border: #eef1f7;
  --mes-radius: 16px;
  --mes-text: #1f2733;
  --mes-muted: #7b8794;
  --mes-faint: #9aa5b1;
  --mes-shadow: 0 1px 2px rgba(16, 24, 40, 0.04), 0 10px 26px -16px rgba(16, 24, 40, 0.16);
  --mes-shadow-hover: 0 2px 8px rgba(16, 24, 40, 0.06), 0 18px 36px -16px rgba(16, 24, 40, 0.22);

  min-height: calc(100% + var(--app-content-padding, 20px) * 2);
  margin: calc(-1 * var(--app-content-padding, 20px));
  padding: var(--app-content-padding, 20px) var(--app-content-padding, 20px) 24px;
  background:
    radial-gradient(1200px 420px at 8% -10%, #eaf2ff 0%, rgba(234, 242, 255, 0) 60%),
    radial-gradient(900px 380px at 100% 0%, #eafaf3 0%, rgba(234, 250, 243, 0) 55%), var(--mes-bg);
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

  /* 卡片标题 */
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
      background: linear-gradient(180deg, #5b9dff, #3b82f6);
    }
  }

  .mes-card__sub {
    margin-top: 2px;
    font-size: 12px;
    color: var(--mes-faint);
    font-weight: 400;
  }

  /* 顶部欢迎条 */
  .hero {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
    margin-bottom: 16px;
    padding: 20px 24px;
    border: 1px solid #e8eeff;
    border-radius: 20px;
    background:
      radial-gradient(520px 180px at 12% 0%, rgba(96, 165, 250, 0.16), rgba(96, 165, 250, 0) 70%),
      radial-gradient(420px 200px at 92% 110%, rgba(45, 212, 191, 0.16), rgba(45, 212, 191, 0) 70%),
      linear-gradient(120deg, #ffffff 0%, #f7faff 55%, #f6fffb 100%);
    box-shadow: 0 1px 2px rgba(16, 24, 40, 0.03), 0 14px 32px -22px rgba(59, 130, 246, 0.5);
  }

  .hero__main {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .hero__avatar {
    box-shadow: 0 0 0 4px #fff, 0 0 0 5px #e2ecff;
  }

  .hero__title {
    font-size: 19px;
    font-weight: 600;
    letter-spacing: 0.2px;
  }

  .hero__name {
    color: #2563eb;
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
    color: #4b5563;
    background: rgba(255, 255, 255, 0.85);
    border: 1px solid #e6ecf5;
    border-radius: 999px;
    backdrop-filter: blur(4px);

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
      background: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.16);
    }

    &--green {
      background: #10b981;
      box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.16);
    }
  }
}

@media (max-width: 768px) {
  .mes-home {
    padding: 14px;
  }
}
</style>

<!-- 首页待办与异常提醒面板 -->
<template>
  <el-card shadow="never" class="mes-card alert-card">
    <template #header>
      <div class="flex items-center justify-between">
        <div>
          <div class="mes-card__title">待办与异常</div>
          <div class="mes-card__sub">需要你尽快处理的事项</div>
        </div>
        <span class="alert-total">{{ totalCount }}</span>
      </div>
    </template>
    <div class="alert-list">
      <div
        v-for="item in alertItems"
        :key="item.label"
        class="alert-item"
        :class="{ 'is-zero': !item.count }"
        @click="emit('navigate', item.routeName)"
      >
        <span class="alert-item__icon" :style="{ color: item.color, background: item.bg }">
          <Icon :icon="item.icon" :size="17" />
        </span>
        <div class="alert-item__body">
          <div class="alert-item__label">{{ item.label }}</div>
          <div class="alert-item__desc">{{ item.desc }}</div>
        </div>
        <span class="alert-item__count" :style="item.count ? { color: item.color, background: item.bg } : {}">
          {{ item.count }}
        </span>
        <Icon class="alert-item__arrow" icon="ep:arrow-right" :size="13" />
      </div>
    </div>
  </el-card>
</template>

<script lang="ts" setup>
import { MesHomeSummaryVO } from '@/api/mes/home'

defineOptions({ name: 'HomeAlertPanel' })

const props = defineProps<{
  summary: MesHomeSummaryVO
}>()

const emit = defineEmits<{
  navigate: [name: string]
}>()

/** 待办提醒列表：每项包含标签、描述、图标、目标路由名称、数量 */
const alertItems = computed(() => [
  {
    label: '安灯报警',
    desc: '未处置的安灯呼叫',
    icon: 'ep:warning-filled',
    routeName: 'MesProAndon',
    count: props.summary.andonActiveCount,
    color: '#f43f5e',
    bg: 'rgba(244, 63, 94, 0.1)'
  },
  {
    label: '设备维修',
    desc: '待处理的维修工单',
    icon: 'ep:set-up',
    routeName: 'MesDvRepair',
    count: props.summary.repairActiveCount,
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.12)'
  },
  {
    label: '待排产工单',
    desc: '草稿状态的生产工单',
    icon: 'ep:document-checked',
    routeName: 'MesProWorkOrder',
    count: props.summary.workOrderPrepareCount,
    color: '#3b82f6',
    bg: 'rgba(59, 130, 246, 0.1)'
  }
])

/** 待办总数 */
const totalCount = computed(() => alertItems.value.reduce((sum, item) => sum + (item.count || 0), 0))
</script>

<style lang="scss" scoped>
.alert-card {
  :deep(.el-card__body) {
    padding: 8px 12px 12px;
  }
}

.alert-total {
  min-width: 26px;
  height: 22px;
  padding: 0 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  background: #f4f7fb;
  border-radius: 999px;
  font-variant-numeric: tabular-nums;
}

.alert-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.alert-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 12px;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    transform 0.2s ease;

  &:hover {
    background: #f8fafd;
    transform: translateX(2px);

    .alert-item__arrow {
      opacity: 1;
      transform: translateX(2px);
    }
  }

  &.is-zero {
    opacity: 0.62;
  }

  &__icon {
    flex: none;
    width: 36px;
    height: 36px;
    border-radius: 11px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  &__body {
    flex: 1;
    min-width: 0;
  }

  &__label {
    font-size: 13.5px;
    font-weight: 500;
    color: var(--mes-text, #1f2733);
  }

  &__desc {
    margin-top: 2px;
    font-size: 11.5px;
    color: var(--mes-faint, #9aa5b1);
  }

  &__count {
    flex: none;
    min-width: 26px;
    height: 22px;
    padding: 0 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 600;
    border-radius: 999px;
    color: #94a3b8;
    background: #f4f7fb;
    font-variant-numeric: tabular-nums;
  }

  &__arrow {
    flex: none;
    color: #c7d2e0;
    opacity: 0;
    transition:
      opacity 0.2s ease,
      transform 0.2s ease;
  }
}
</style>

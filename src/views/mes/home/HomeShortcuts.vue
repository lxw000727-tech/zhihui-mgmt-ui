<!-- 首页快捷入口网格 -->
<template>
  <el-card shadow="never" class="mes-card">
    <template #header>
      <div class="flex items-center justify-between">
        <div>
          <div class="mes-card__title">快捷入口</div>
          <div class="mes-card__sub">高频操作一键直达</div>
        </div>
      </div>
    </template>
    <div class="shortcut-grid">
      <div
        v-for="item in shortcuts"
        :key="item.name"
        class="shortcut"
        @click="emit('navigate', item.routeName)"
      >
        <span class="shortcut__icon" :style="{ color: item.color, background: item.bg }">
          <Icon :icon="item.icon" :size="20" />
        </span>
        <span class="shortcut__name">{{ item.name }}</span>
      </div>
    </div>
  </el-card>
</template>

<script lang="ts" setup>
defineOptions({ name: 'HomeShortcuts' })

const emit = defineEmits<{
  navigate: [name: string]
}>()

/** 快捷入口列表，3×3 网格布局与工单状态分布面板等高 */
const shortcuts = [
  {
    name: '生产工单',
    icon: 'ep:document',
    routeName: 'MesProWorkOrder',
    color: '#3b82f6',
    bg: 'rgba(59,130,246,0.10)'
  },
  {
    name: '生产报工',
    icon: 'ep:edit',
    routeName: 'MesProFeedback',
    color: '#10b981',
    bg: 'rgba(16,185,129,0.10)'
  },
  {
    name: '质量检验',
    icon: 'ep:search',
    routeName: 'MesQcIqc',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.12)'
  },
  {
    name: '库存查询',
    icon: 'ep:box',
    routeName: 'MesWmMaterialStock',
    color: '#f43f5e',
    bg: 'rgba(244,63,94,0.10)'
  },
  {
    name: '设备台账',
    icon: 'ep:cpu',
    routeName: 'MesDvMachinery',
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,0.10)'
  },
  {
    name: '生产任务',
    icon: 'ep:list',
    routeName: 'MesProTask',
    color: '#0ea5e9',
    bg: 'rgba(14,165,233,0.10)'
  },
  {
    name: '到货通知',
    icon: 'ep:van',
    routeName: 'MesWmArrivalNotice',
    color: '#14b8a6',
    bg: 'rgba(20,184,166,0.10)'
  },
  {
    name: '设备维修',
    icon: 'ep:set-up',
    routeName: 'MesDvRepair',
    color: '#f97316',
    bg: 'rgba(249,115,22,0.10)'
  },
  {
    name: '流转卡',
    icon: 'ep:tickets',
    routeName: 'MesProCard',
    color: '#ec4899',
    bg: 'rgba(236,72,153,0.10)'
  }
]
</script>

<style lang="scss" scoped>
.shortcut-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.shortcut {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 8px 14px;
  border: 1px solid transparent;
  border-radius: 14px;
  background: #fafbfe;
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    background: #fff;
    border-color: #e3ebf7;
    transform: translateY(-2px);
    box-shadow: 0 10px 24px -16px rgba(16, 24, 40, 0.28);
  }

  &__icon {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  &__name {
    font-size: 12.5px;
    color: #55607a;
    letter-spacing: 0.2px;
  }
}

@media (max-width: 480px) {
  .shortcut-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>

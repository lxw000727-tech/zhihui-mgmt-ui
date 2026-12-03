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
        v-for="item in visibleShortcuts"
        :key="item.name"
        class="shortcut"
        @click="emit('navigate', item.routeName)"
      >
        <span class="shortcut__icon" :style="{ color: item.color, background: item.bg }">
          <Icon :icon="item.icon" :size="20" />
        </span>
        <span class="shortcut__name">{{ item.name }}</span>
      </div>
      <el-empty
        v-if="visibleShortcuts.length === 0"
        description="当前角色暂无可用快捷入口"
        :image-size="60"
      />
    </div>
  </el-card>
</template>

<script lang="ts" setup>
import { useRouter } from 'vue-router'
import { checkPermi } from '@/utils/permission'

defineOptions({ name: 'HomeShortcuts' })

const router = useRouter()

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
  },
  // ERP / 办公角色可见入口：按动态路由是否存在过滤，避免越权入口
  {
    name: '销售订单',
    icon: 'ep:document',
    routeName: 'ErpSaleOrder',
    color: '#3b82f6',
    bg: 'rgba(59,130,246,0.10)'
  },
  {
    name: '销售出库',
    icon: 'ep:box',
    routeName: 'ErpSaleOut',
    color: '#f43f5e',
    bg: 'rgba(244,63,94,0.10)'
  },
  {
    name: '发运单',
    icon: 'ep:van',
    routeName: 'ErpSaleShipment',
    color: '#14b8a6',
    bg: 'rgba(20,184,166,0.10)'
  },
  {
    name: '销售退货',
    icon: 'ep:refresh-left',
    routeName: 'ErpSaleReturn',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.12)'
  },
  {
    name: '采购入库',
    icon: 'ep:download',
    routeName: 'ErpPurchaseIn',
    color: '#10b981',
    bg: 'rgba(16,185,129,0.10)'
  },
  {
    name: '采购订单',
    icon: 'ep:shopping-cart',
    routeName: 'ErpPurchaseOrder',
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,0.10)'
  },
  {
    name: '收款单',
    icon: 'ep:money',
    routeName: 'ErpFinanceReceipt',
    color: '#10b981',
    bg: 'rgba(16,185,129,0.10)'
  },
  {
    name: '付款单',
    icon: 'ep:wallet',
    routeName: 'ErpFinancePayment',
    color: '#f97316',
    bg: 'rgba(249,115,22,0.10)'
  },
  {
    name: '发票管理',
    icon: 'ep:tickets',
    routeName: 'ErpFinanceInvoice',
    color: '#3b82f6',
    bg: 'rgba(59,130,246,0.10)'
  },
  {
    name: '待办任务',
    icon: 'ep:bell',
    routeName: 'BpmTodoTask',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.12)'
  },
  {
    name: '邮件中心',
    icon: 'ep:message',
    routeName: 'MailCenter',
    color: '#0ea5e9',
    bg: 'rgba(14,165,233,0.10)'
  },
  {
    name: '薪酬核算',
    icon: 'ep:calendar',
    routeName: 'HrPayroll',
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,0.10)'
  }
]

/** 入口对应的接口权限：仅路由存在不够，菜单可能未授予查询 API */
const shortcutPermissions: Record<string, string> = {
  生产工单: 'mes:pro-work-order:query',
  生产报工: 'mes:pro-feedback:query',
  质量检验: 'mes:qc-iqc:query',
  库存查询: 'mes:wm-material-stock:query',
  设备台账: 'mes:dv-machinery:query',
  生产任务: 'mes:pro-task:query',
  到货通知: 'mes:wm-arrival-notice:query',
  设备维修: 'mes:dv-repair:query',
  流转卡: 'mes:pro-card:query',
  销售订单: 'erp:sale-order:query',
  销售出库: 'erp:sale-out:query',
  发运单: 'erp:sale-shipment:query',
  销售退货: 'erp:sale-return:query',
  采购入库: 'erp:purchase-in:query',
  采购订单: 'erp:purchase-order:query',
  收款单: 'erp:finance-receipt:query',
  付款单: 'erp:finance-payment:query',
  发票管理: 'erp:finance-invoice:query',
  待办任务: 'bpm:task:query',
  邮件中心: 'system:mail:query',
  薪酬核算: 'system:hr-payroll:query'
}

/** 只展示当前账号已注册且有查询权限的动态路由，最多 9 个，保持 3×3 视觉 */
const visibleShortcuts = computed(() =>
  shortcuts
    .filter((item) => {
      const perm = shortcutPermissions[item.name]
      return router.hasRoute(item.routeName) && (!perm || checkPermi([perm]))
    })
    .slice(0, 9)
)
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

<!-- 拓普定制 · B4：销售退款单详情弹窗 -->
<template>
  <Dialog title="退款单详情" v-model="dialogVisible" width="720px">
    <el-descriptions :column="2" border v-loading="loading">
      <el-descriptions-item label="退款单号">{{ data.no }}</el-descriptions-item>
      <el-descriptions-item label="退款状态">
        <dict-tag :type="DICT_TYPE.ERP_SALE_REFUND_STATUS" :value="data.status ?? -1" />
      </el-descriptions-item>
      <el-descriptions-item label="退货单号">{{ data.returnNo }}</el-descriptions-item>
      <el-descriptions-item label="关联订单">{{ data.orderNo }}</el-descriptions-item>
      <el-descriptions-item label="客户">{{ data.customerName }}</el-descriptions-item>
      <el-descriptions-item label="结算账户">
        {{ accountName ?? data.accountId }}
      </el-descriptions-item>
      <el-descriptions-item label="退款金额">
        {{ erpPriceInputFormatter(data.refundPrice) }}
      </el-descriptions-item>
      <el-descriptions-item label="退款成功时间">
        {{ data.refundTime ? formatDate(data.refundTime) : '-' }}
      </el-descriptions-item>
      <el-descriptions-item label="红冲标记">{{ redFlagLabel }}</el-descriptions-item>
      <el-descriptions-item label="冲抵收款单">{{ data.receiptId ?? '-' }}</el-descriptions-item>
      <el-descriptions-item v-if="data.failReason" label="失败原因" :span="2">
        <el-tag type="danger">{{ data.failReason }}</el-tag>
      </el-descriptions-item>
      <el-descriptions-item label="备注" :span="2">{{ data.remark || '-' }}</el-descriptions-item>
      <el-descriptions-item label="创建时间">
        {{ data.createTime ? formatDate(data.createTime) : '-' }}
      </el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button
        v-if="data.invoiceRedFlag === SaleRefundInvoiceRedFlagEnum.PENDING"
        type="danger"
        @click="redInvoiceRef.open(data as SaleRefundVO)"
      >
        登记红字发票
      </el-button>
      <el-button @click="dialogVisible = false">关 闭</el-button>
    </template>
  </Dialog>

  <!-- 待红冲：登记红字发票（带入退款单与关联蓝字发票） -->
  <RedInvoiceRegisterDialog ref="redInvoiceRef" @success="reload" />
</template>

<script setup lang="ts">
import { DICT_TYPE } from '@/utils/dict'
import { formatDate } from '@/utils/formatTime'
import { erpPriceInputFormatter } from '@/utils'
import { AccountApi } from '@/api/erp/finance/account'
import { SaleRefundApi, SaleRefundVO, SaleRefundInvoiceRedFlagEnum } from '@/api/erp/sale/refund'
import RedInvoiceRegisterDialog from '@/views/erp/finance/invoice/components/RedInvoiceRegisterDialog.vue'

/** 销售退款单 详情 */
defineOptions({ name: 'SaleRefundDetail' })

const RedFlagLabels: Record<number, string> = {
  [SaleRefundInvoiceRedFlagEnum.NONE]: '无需红冲',
  [SaleRefundInvoiceRedFlagEnum.PENDING]: '待红冲',
  [SaleRefundInvoiceRedFlagEnum.DONE]: '已红冲'
}

const dialogVisible = ref(false) // 弹窗的是否展示
const loading = ref(false) // 加载中
const data = ref<Partial<SaleRefundVO>>({}) // 详情数据
const accountName = ref<string | undefined>() // 结算账户名称

const redFlagLabel = computed(() => RedFlagLabels[data.value.invoiceRedFlag as number] ?? '-')

/** 打开弹窗 */
const open = async (id: number) => {
  dialogVisible.value = true
  loading.value = true
  data.value = {}
  accountName.value = undefined
  try {
    data.value = await SaleRefundApi.getSaleRefund(id)
    const accounts = await AccountApi.getAccountSimpleList()
    accountName.value = accounts.find((a) => a.id === data.value.accountId)?.name
  } finally {
    loading.value = false
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 红字发票登记弹窗 */
const redInvoiceRef = ref()
const reload = () => {
  if (data.value.id) {
    open(data.value.id)
  }
}
</script>

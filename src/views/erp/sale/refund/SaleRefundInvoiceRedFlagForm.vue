<!-- 拓普定制 · B4：销售退款单「红冲标记」设置弹窗（PUT /erp/sale-refund/update-invoice-red-flag） -->
<template>
  <Dialog title="设置红冲标记" v-model="dialogVisible" width="480px">
    <el-form label-width="90px">
      <el-form-item label="退款单号">
        <el-input :model-value="data?.no" disabled />
      </el-form-item>
      <el-form-item label="红冲标记">
        <el-radio-group v-model="invoiceRedFlag">
          <el-radio v-for="(label, value) in RedFlagLabels" :key="value" :label="Number(value)">
            {{ label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button type="primary" :loading="loading" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { useMessage } from '@/hooks/web/useMessage'
import {
  SaleRefundApi,
  SaleRefundVO,
  SaleRefundInvoiceRedFlagEnum
} from '@/api/erp/sale/refund'

/** 销售退款单 红冲标记表单 */
defineOptions({ name: 'SaleRefundInvoiceRedFlagForm' })

const message = useMessage()

const RedFlagLabels: Record<number, string> = {
  [SaleRefundInvoiceRedFlagEnum.NONE]: '无需红冲',
  [SaleRefundInvoiceRedFlagEnum.PENDING]: '待红冲',
  [SaleRefundInvoiceRedFlagEnum.DONE]: '已红冲'
}

const dialogVisible = ref(false) // 弹窗的是否展示
const loading = ref(false) // 提交的加载中
const data = ref<SaleRefundVO>() // 当前行
const invoiceRedFlag = ref<number>(SaleRefundInvoiceRedFlagEnum.NONE)

/** 打开弹窗 */
const open = (row: SaleRefundVO) => {
  data.value = row
  invoiceRedFlag.value = row.invoiceRedFlag ?? SaleRefundInvoiceRedFlagEnum.NONE
  dialogVisible.value = true
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  if (!data.value?.id) return
  loading.value = true
  try {
    await SaleRefundApi.updateSaleRefundInvoiceRedFlag(data.value.id, invoiceRedFlag.value)
    message.success('红冲标记已更新')
    dialogVisible.value = false
    emit('success')
  } finally {
    loading.value = false
  }
}
</script>

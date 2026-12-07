<!-- 平台定制 · B4 收口：退货单「确认退款完成」弹窗
  流程：打开即调 GET /erp/sale-return/refund-finish-preview?id=
        → 明示 累计已退 / 应退上限 / 差额 + 「确认后剩余金额视为不再退付」
        → canConfirm=false 时展示 blockReason 且确认按钮禁用
        → 确认调 PUT /erp/sale-return/confirm-refund-finished（体 { id, remark? }）
-->
<template>
  <Dialog title="确认退款完成" v-model="dialogVisible" width="560px">
    <div v-loading="loading">
      <!-- 预览加载失败 -->
      <el-alert
        v-if="previewError"
        :title="previewError"
        type="error"
        :closable="false"
        show-icon
        class="mb-12px"
      />
      <template v-else-if="preview">
        <el-descriptions :column="1" border size="small" class="mb-12px">
          <el-descriptions-item label="累计已退">
            <span class="font-600">{{ erpPriceInputFormatter(preview.refundedPrice) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="应退上限">
            {{ erpPriceInputFormatter(preview.capAmount) }}
          </el-descriptions-item>
          <el-descriptions-item label="差额（应退上限 − 累计已退）">
            <el-tag :type="preview.remainingAmount > 0 ? 'warning' : 'success'">
              {{ erpPriceInputFormatter(preview.remainingAmount) }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
        <el-alert type="warning" :closable="false" show-icon class="mb-12px">
          确认后剩余金额视为不再退付
        </el-alert>
        <el-alert
          v-if="!preview.canConfirm"
          :title="`当前不可确认：${preview.blockReason || '不满足确认条件'}`"
          type="error"
          :closable="false"
          show-icon
          class="mb-12px"
        />
        <el-form label-width="60px">
          <el-form-item label="备注">
            <el-input
              v-model="remark"
              type="textarea"
              :rows="2"
              maxlength="200"
              placeholder="可选，确认备注"
              :disabled="!canSubmit"
            />
          </el-form-item>
        </el-form>
      </template>
    </div>
    <template #footer>
      <el-button
        type="primary"
        :loading="submitting"
        :disabled="!canSubmit"
        @click="handleConfirm"
      >
        确认退款完成
      </el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { erpPriceInputFormatter } from '@/utils'
import { useMessage } from '@/hooks/web/useMessage'
import { SaleReturnApi } from '@/api/erp/sale/return'
import type { SaleReturnRefundFinishPreviewVO } from '@/api/erp/sale/refund'

/** 退货单 确认退款完成 */
defineOptions({ name: 'SaleReturnRefundFinishConfirm' })

const message = useMessage()

const dialogVisible = ref(false) // 弹窗的是否展示
const loading = ref(false) // 预览加载中
const submitting = ref(false) // 提交中
const returnId = ref<number>() // 退货单编号
const preview = ref<SaleReturnRefundFinishPreviewVO | null>(null) // 预览数据
const previewError = ref('') // 预览失败原因
const remark = ref('') // 备注

/** 可提交：预览成功且 canConfirm=true，且不在加载/提交中 */
const canSubmit = computed(
  () => !!preview.value && preview.value.canConfirm && !loading.value && !submitting.value
)

/** 打开弹窗：先调 preview */
const open = async (id: number) => {
  returnId.value = id
  preview.value = null
  previewError.value = ''
  remark.value = ''
  submitting.value = false
  dialogVisible.value = true
  loading.value = true
  try {
    preview.value = await SaleReturnApi.getRefundFinishPreview(id)
  } catch (e: any) {
    previewError.value = e?.msg || e?.message || '预览加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 确认 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const handleConfirm = async () => {
  if (!canSubmit.value || !returnId.value) return
  try {
    await message.confirm(
      `累计已退 ${erpPriceInputFormatter(preview.value!.refundedPrice)}，差额 ${erpPriceInputFormatter(
        preview.value!.remainingAmount
      )} 确认后视为不再退付。确定确认退款完成吗？`
    )
  } catch {
    return
  }
  submitting.value = true
  try {
    await SaleReturnApi.confirmRefundFinished({
      id: returnId.value,
      remark: remark.value || undefined
    })
    message.success('已确认退款完成')
    dialogVisible.value = false
    emit('success')
  } finally {
    submitting.value = false
  }
}
</script>

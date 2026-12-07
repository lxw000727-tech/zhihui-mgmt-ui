<!-- 平台定制 · B4：销售退款单「建单」弹窗
  约束：
  - 仅挂已审核退货单（status=20）；
  - 结算账户 accountId 必填并做前端校验（后端创建时不校验、执行才失败，这里必须拦住）；
  - 表单字段 = 后端 SaleRefundCreateReqVO：returnId / refundPrice / accountId / remark，
    不得出现 retry_count / refund_user_id / file_url（后端不存在）。
-->
<template>
  <Dialog title="新增退款单" v-model="dialogVisible" width="760px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="110px"
      v-loading="formLoading"
    >
      <el-alert
        v-if="previewError && formData.returnId != null"
        type="error"
        :closable="false"
        show-icon
        class="mb-16px"
        title="退款金额暂不可用"
        description="应退/已退/未退金额取数失败（已停用旧的本地口径），请关闭弹窗重试"
      />
      <el-row :gutter="20">
        <el-col :span="16">
          <el-form-item label="退货单" prop="returnId">
            <el-input v-model="formData.returnNo" readonly placeholder="请选择已审核的退货单">
              <template #append>
                <el-button @click="openReturnPicker"><Icon icon="ep:search" /> 选择</el-button>
              </template>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="售后类型">
            <el-input :model-value="afterSaleTypeLabel" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-form-item label="关联订单">
            <el-input v-model="formData.orderNo" disabled placeholder="选择退货单后带出" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="客户">
            <el-input v-model="formData.customerName" disabled placeholder="选择退货单后带出" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="应退金额">
            <el-input
              :model-value="previewUnavailable ? '暂不可用' : erpPriceInputFormatter(capAmount)"
              disabled
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="已退金额">
            <el-input
              :model-value="previewUnavailable ? '暂不可用' : erpPriceInputFormatter(refundedAmount)"
              disabled
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="未退金额">
            <el-input
              :model-value="previewUnavailable ? '暂不可用' : erpPriceInputFormatter(remainingAmount)"
              disabled
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="退款金额" prop="refundPrice">
            <el-input-number
              v-model="formData.refundPrice"
              :min="0"
              :max="remainingAmount"
              :precision="2"
              :step="1"
              :disabled="previewUnavailable"
              controls-position="right"
              placeholder="请输入退款金额"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-form-item label="结算账户" prop="accountId">
            <el-select
              v-model="formData.accountId"
              clearable
              filterable
              placeholder="请选择结算账户（必填）"
              class="!w-1/1"
            >
              <el-option
                v-for="item in accountList"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="备注" prop="remark">
            <el-input
              v-model="formData.remark"
              type="textarea"
              :rows="2"
              placeholder="请输入备注"
              maxlength="200"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :loading="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>

  <!-- 选择已审核退货单（单选） -->
  <SaleReturnRefundPicker ref="returnPickerRef" @success="handleReturnPicked" />
</template>

<script setup lang="ts">
import { SaleRefundApi, SaleRefundCreateReqVO } from '@/api/erp/sale/refund'
import { SaleReturnApi, SaleReturnVO } from '@/api/erp/sale/return'
import { AccountApi, AccountVO } from '@/api/erp/finance/account'
import { erpPriceInputFormatter } from '@/utils'
import SaleReturnRefundPicker from './components/SaleReturnRefundPicker.vue'

/** 销售退款单 建单表单 */
defineOptions({ name: 'SaleRefundForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 表单的加载中

/** 表单数据（字段与后端 SaleRefundCreateReqVO 同口径；展示用字段以下划线前缀区分，不提交） */
const formData = ref({
  returnId: undefined as number | undefined, // 退货单编号（必填，经选单弹窗选择）
  returnNo: undefined as string | undefined, // 展示：退货单号
  orderId: undefined as number | undefined, // 展示：关联订单编号
  orderNo: undefined as string | undefined, // 展示：关联订单号
  customerId: undefined as number | undefined, // 展示：客户编号
  customerName: undefined as string | undefined, // 展示：客户名称
  afterSaleType: undefined as number | undefined, // 展示：售后类型（随退货单联动）
  totalPrice: 0, // 展示：应退金额（退货单合计）
  refundedPrice: 0, // 展示：已退金额
  refundPrice: undefined as number | undefined, // 退款金额（必填，≤ 未退金额）
  accountId: undefined as number | undefined, // 结算账户（必填）
  remark: undefined as string | undefined // 备注
})

/** 售后类型文案（与 SaleReturnVO.afterSaleType 同口径：1退货退款、2仅退款） */
const AfterSaleTypeLabels: Record<number, string> = { 1: '退货退款', 2: '仅退款' }
const afterSaleTypeLabel = computed(
  () => (formData.value.afterSaleType != null && AfterSaleTypeLabels[formData.value.afterSaleType]) || '-'
)

/** 应退上限 / 已退 / 未退：只认后端 refund-finish-preview 三数（F1 口径），取不到即 fail-closed */
const previewAmount = ref<{
  capAmount: number
  refundedPrice: number
  remainingAmount: number
} | null>(null)
const previewLoading = ref(false)
const previewError = ref(false)
/** 三数是否不可用：失败或未取到 → 不展示金额、禁用退款相关操作 */
const previewUnavailable = computed(() => previewError.value || !previewAmount.value)

const capAmount = computed(() => previewAmount.value?.capAmount)
const refundedAmount = computed(() => previewAmount.value?.refundedPrice)
const remainingAmount = computed(() => previewAmount.value?.remainingAmount ?? 0)

/**
 * 拉取「退款收口」预览，只取金额三字段（capAmount / refundedPrice / remainingAmount）。
 * 明确不读 canConfirm 与 blockReason：那是「确认退款完成」的收口语义，与建单无关。
 * F1 口径定案：应退=capAmount、已退=refundedPrice、未退=remainingAmount；
 * 退货单表头 totalPrice 为历史值，任何情况下都不允许再拿它当「应退」。
 * 接口失败一律 fail-closed：三数不展示、退款金额不可填，避免用旧口径录入。
 */
const fetchPreview = async (returnId: number) => {
  previewLoading.value = true
  previewError.value = false
  try {
    const p = await SaleReturnApi.getRefundFinishPreview(returnId)
    previewAmount.value = {
      capAmount: p?.capAmount ?? 0,
      refundedPrice: p?.refundedPrice ?? 0,
      remainingAmount: p?.remainingAmount ?? 0
    }
  } catch (e) {
    // fail-closed：不回退本地「合计 - 已退」口径
    previewAmount.value = null
    previewError.value = true
    console.warn('[SaleRefundForm] refund-finish-preview 调用失败，退款金额区置为错误态（fail-closed）', e)
  } finally {
    previewLoading.value = false
  }
}

/** 校验规则 */
const validateRefundPrice = (_rule: any, value: number, callback: (err?: Error) => void) => {
  if (value == null || value === undefined || isNaN(value)) {
    callback(new Error('退款金额不能为空'))
    return
  }
  if (value <= 0) {
    callback(new Error('退款金额必须大于 0'))
    return
  }
  if (formData.value.returnId == null) {
    callback(new Error('请先选择退货单'))
    return
  }
  // fail-closed：三数取不到时不允许录入退款金额
  if (previewUnavailable.value) {
    callback(new Error('退款金额暂不可用（应退/未退取数失败），请稍后重试'))
    return
  }
  if (value > remainingAmount.value) {
    callback(new Error(`退款金额不能超过未退金额 ${erpPriceInputFormatter(remainingAmount.value)}`))
    return
  }
  callback()
}
const formRules = reactive({
  returnId: [{ required: true, message: '请选择已审核的退货单', trigger: 'change' }],
  refundPrice: [{ required: true, validator: validateRefundPrice, trigger: 'blur' }],
  accountId: [{ required: true, message: '结算账户不能为空', trigger: 'change' }]
})
const formRef = ref() // 表单 Ref
const accountList = ref<AccountVO[]>([]) // 结算账户列表

/** 打开弹窗 */
const open = async () => {
  dialogVisible.value = true
  resetForm()
  // 账户列表加载失败不阻塞表单（结算账户为必填项，用户可重开弹窗再试）
  try {
    accountList.value = await AccountApi.getAccountSimpleList()
  } catch {
    accountList.value = []
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 打开【退货单选单】弹窗 */
const returnPickerRef = ref()
const openReturnPicker = () => returnPickerRef.value.open(formData.value.returnId)

/** 选单回调：类型与金额联动 */
const handleReturnPicked = async (ret: SaleReturnVO) => {
  formData.value.returnId = ret.id
  formData.value.returnNo = ret.no
  formData.value.orderId = ret.orderId
  formData.value.orderNo = ret.orderNo
  formData.value.customerId = ret.customerId
  formData.value.customerName = ret.customerName
  formData.value.afterSaleType = ret.afterSaleType
  formData.value.totalPrice = ret.totalPrice ?? 0
  formData.value.refundedPrice = ret.refundPrice ?? 0
  // 换单先清掉上一单的预览口径，避免串数；随后按本单退货单 id 取后端口径
  previewAmount.value = null
  if (ret.id != null) {
    await fetchPreview(ret.id)
  }
  // 默认退付全部未退金额（后端 cap 口径）；三数不可用时不预填，等用户重试
  formData.value.refundPrice =
    !previewUnavailable.value && remainingAmount.value > 0 ? remainingAmount.value : undefined
  // 结算账户：优先带退货单上的账户，其次默认账户
  if (!formData.value.accountId) {
    // 结算账户：优先带退货单上的账户，其次默认账户
    const fromReturn = ret.accountId
    const def = accountList.value.find((a) => a.defaultStatus)
    formData.value.accountId = fromReturn ?? def?.id
  }
  formRef.value?.validateField(['returnId', 'refundPrice'])
}

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  // 结算账户前端硬拦截（后端创建时不校验、执行才失败）
  if (!formData.value.accountId) {
    message.error('请选择结算账户')
    return
  }
  if (!formData.value.returnId) {
    message.error('请选择已审核的退货单')
    return
  }
  // 提交请求（仅提交后端存在的字段）
  formLoading.value = true
  try {
    const data: SaleRefundCreateReqVO = {
      returnId: formData.value.returnId,
      refundPrice: formData.value.refundPrice!,
      accountId: formData.value.accountId,
      remark: formData.value.remark
    }
    await SaleRefundApi.createSaleRefund(data)
    message.success(t('common.createSuccess'))
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  previewAmount.value = null
  previewError.value = false
  previewLoading.value = false
  formData.value = {
    returnId: undefined,
    returnNo: undefined,
    orderId: undefined,
    orderNo: undefined,
    customerId: undefined,
    customerName: undefined,
    afterSaleType: undefined,
    totalPrice: 0,
    refundedPrice: 0,
    refundPrice: undefined,
    accountId: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>

<!-- 拓普定制 · B4：销售退款单「建单」弹窗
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
            <el-input :model-value="erpPriceInputFormatter(formData.totalPrice)" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="已退金额">
            <el-input :model-value="erpPriceInputFormatter(formData.refundedPrice)" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="未退金额">
            <el-input :model-value="erpPriceInputFormatter(remainingAmount)" disabled />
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
import { SaleReturnVO } from '@/api/erp/sale/return'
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

/** 应退上限（未退金额）：应退 - 已退 */
const capAmount = computed(() => {
  const total = formData.value.totalPrice ?? 0
  return Math.round((total - formData.value.refundedPrice) * 100) / 100
})
const remainingAmount = computed(() => capAmount.value)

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
  if (value > capAmount.value) {
    callback(new Error(`退款金额不能超过未退金额 ${erpPriceInputFormatter(capAmount.value)}`))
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
const handleReturnPicked = (ret: SaleReturnVO) => {
  formData.value.returnId = ret.id
  formData.value.returnNo = ret.no
  formData.value.orderId = ret.orderId
  formData.value.orderNo = ret.orderNo
  formData.value.customerId = ret.customerId
  formData.value.customerName = ret.customerName
  formData.value.afterSaleType = ret.afterSaleType
  formData.value.totalPrice = ret.totalPrice ?? 0
  formData.value.refundedPrice = ret.refundPrice ?? 0
  // 默认退付全部未退金额
  formData.value.refundPrice = capAmount.value > 0 ? capAmount.value : undefined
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

<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="1440">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
      :disabled="disabled"
    >
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="退货单号" prop="no">
            <el-input disabled v-model="formData.no" placeholder="保存时自动生成" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="退货时间" prop="returnTime">
            <el-date-picker
              v-model="formData.returnTime"
              type="date"
              value-format="x"
              placeholder="选择退货时间"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="关联订单" prop="orderNo">
            <el-input v-model="formData.orderNo" readonly>
              <template #append>
                <el-button @click="openSaleOrderReturnEnableList">
                  <Icon icon="ep:search" /> 选择
                </el-button>
              </template>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="客户" prop="customerId">
            <el-select
              v-model="formData.customerId"
              clearable
              filterable
              disabled
              placeholder="请选择客户"
              class="!w-1/1"
            >
              <el-option
                v-for="item in customerList"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="销售人员" prop="saleUserId">
            <el-select
              v-model="formData.saleUserId"
              clearable
              filterable
              placeholder="请选择销售人员"
              class="!w-1/1"
            >
              <el-option
                v-for="item in userList"
                :key="item.id"
                :label="item.nickname"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-form-item label="备注" prop="remark">
            <el-input
              type="textarea"
              v-model="formData.remark"
              :rows="1"
              placeholder="请输入备注"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="附件" prop="fileUrl">
            <UploadFile :is-show-tip="false" v-model="formData.fileUrl" :limit="1" />
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 子表的表单 -->
      <ContentWrap>
        <el-tabs v-model="subTabsName" class="-mt-15px -mb-10px">
          <el-tab-pane label="退货产品清单" name="item">
            <SaleReturnItemForm ref="itemFormRef" :items="formData.items" :disabled="disabled" />
          </el-tab-pane>
        </el-tabs>
      </ContentWrap>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="优惠率（%）" prop="discountPercent">
            <el-input-number
              v-model="formData.discountPercent"
              controls-position="right"
              :min="0"
              :precision="2"
              placeholder="请输入优惠率"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="退款优惠" prop="discountPrice">
            <el-input
              disabled
              v-model="formData.discountPrice"
              :formatter="erpPriceInputFormatter"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="优惠后金额">
            <el-input
              disabled
              :model-value="formData.totalPrice - formData.otherPrice"
              :formatter="erpPriceInputFormatter"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="其它费用" prop="otherPrice">
            <el-input-number
              v-model="formData.otherPrice"
              controls-position="right"
              :min="0"
              :precision="2"
              placeholder="请输入其它费用"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="结算账户" prop="accountId">
            <el-select
              v-model="formData.accountId"
              clearable
              filterable
              placeholder="请选择结算账户"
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
        <el-col :span="8">
          <el-form-item label="合计金额" prop="totalPrice">
            <el-input disabled v-model="formData.totalPrice" :formatter="erpPriceInputFormatter" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <!-- 平台定制 · B4 收口：退款进度区（详情模式显示；原详情无该区，此处为最小实现） -->
    <ContentWrap v-if="formType === 'detail' && formData.id" class="mt-16px">
      <div class="flex items-center justify-between mb-10px">
        <span class="text-16px font-600">退款进度</span>
        <el-button
          type="primary"
          size="small"
          :disabled="formData.refundFinished || refundPreviewUnavailable || refundPreviewLoading"
          @click="openRefundFinishConfirm"
          v-hasPermi="['erp:sale-return:confirm-refund']"
        >
          {{ formData.refundFinished ? '退款已完成' : '确认退款完成' }}
        </el-button>
      </div>
      <el-alert
        v-if="refundPreviewLoading"
        type="info"
        :closable="false"
        title="退款金额加载中…"
      />
      <el-alert
        v-else-if="refundPreviewUnavailable"
        type="error"
        :closable="false"
        show-icon
        title="退款金额暂不可用"
        description="应退/已退/未退金额取数失败，已隐藏金额并禁用退款相关操作，请关闭后重试"
      />
      <el-descriptions v-else :column="4" border size="small">
        <el-descriptions-item label="应退金额">
          {{ erpPriceInputFormatter(refundPreview?.capAmount ?? 0) }}
        </el-descriptions-item>
        <el-descriptions-item label="已退金额">
          {{ erpPriceInputFormatter(refundPreview?.refundedPrice ?? 0) }}
        </el-descriptions-item>
        <el-descriptions-item label="未退金额">
          <el-tag :type="(refundPreview?.remainingAmount ?? 0) > 0 ? 'danger' : 'success'">
            {{ erpPriceInputFormatter(refundPreview?.remainingAmount ?? 0) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="退款环节">
          <el-tag :type="formData.refundFinished ? 'success' : 'warning'">
            {{ formData.refundFinished ? '已完成' : '进行中' }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </ContentWrap>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading" v-if="!disabled">
        确 定
      </el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>

  <!-- 可退货的订单列表 -->
  <SaleOrderReturnEnableList ref="saleOrderReturnEnableListRef" @success="handleSaleOrderChange" />

  <!-- 平台定制 · B4 收口：确认退款完成（preview → confirm） -->
  <RefundFinishConfirmDialog ref="refundFinishConfirmRef" @success="handleRefundFinishSuccess" />
</template>
<script setup lang="ts">
import { SaleReturnApi, SaleReturnVO } from '@/api/erp/sale/return'
import type { SaleReturnRefundFinishPreviewVO } from '@/api/erp/sale/refund'
import SaleReturnItemForm from './components/SaleReturnItemForm.vue'
import { CustomerApi, CustomerVO } from '@/api/erp/sale/customer'
import { AccountApi, AccountVO } from '@/api/erp/finance/account'
import { erpPriceInputFormatter, erpPriceMultiply } from '@/utils'
import SaleOrderReturnEnableList from '@/views/erp/sale/order/components/SaleOrderReturnEnableList.vue'
import { SaleOrderItemVO, SaleOrderVO } from '@/api/erp/sale/order'
import * as UserApi from '@/api/system/user'
import RefundFinishConfirmDialog from '@/views/erp/sale/refund/components/RefundFinishConfirmDialog.vue'

/** ERP 销售退货表单 */
defineOptions({ name: 'SaleReturnForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改；detail - 详情
const formData = ref({
  id: undefined as number | undefined,
  customerId: undefined as number | undefined,
  accountId: undefined as number | undefined,
  saleUserId: undefined as number | undefined,
  orderId: undefined as number | undefined,
  returnTime: undefined,
  remark: undefined as string | undefined,
  fileUrl: '',
  discountPercent: 0,
  discountPrice: 0,
  totalPrice: 0,
  otherPrice: 0,
  orderNo: undefined as string | undefined,
  items: [] as SaleOrderItemVO[],
  no: undefined as string | undefined, // 退货单号，后端返回
  // ---- 以下为详情接口回写的只读字段（B4 退款进度区使用）----
  refundPrice: undefined as number | undefined, // 已退金额
  refundFinished: undefined as boolean | undefined, // 退款环节完成标记
  afterSaleType: undefined as number | undefined // 售后类型
})
const formRules = reactive({
  customerId: [{ required: true, message: '客户不能为空', trigger: 'blur' }],
  returnTime: [{ required: true, message: '退货时间不能为空', trigger: 'blur' }]
})
const disabled = computed(() => formType.value === 'detail')
const formRef = ref() // 表单 Ref
const customerList = ref<CustomerVO[]>([]) // 客户列表
const accountList = ref<AccountVO[]>([]) // 账户列表
const userList = ref<UserApi.UserVO[]>([]) // 用户列表

/** 子表的表单 */
const subTabsName = ref('item')
const itemFormRef = ref()

/** 平台定制 · F1：退款三数只认后端 refund-finish-preview（应退=capAmount、已退=refundedPrice、未退=remainingAmount）
 *  退货单表头 totalPrice 是历史值，禁止再当「应退」展示；取数失败即 fail-closed。 */
const refundPreview = ref<SaleReturnRefundFinishPreviewVO | null>(null)
const refundPreviewLoading = ref(false)
const refundPreviewError = ref(false)
const refundPreviewUnavailable = computed(() => refundPreviewError.value || !refundPreview.value)
const loadRefundPreview = async (id: number) => {
  refundPreviewLoading.value = true
  refundPreviewError.value = false
  refundPreview.value = null
  try {
    refundPreview.value = await SaleReturnApi.getRefundFinishPreview(id)
  } catch (e) {
    // fail-closed：不展示旧口径金额，并禁用退款相关操作
    refundPreview.value = null
    refundPreviewError.value = true
    console.warn('[SaleReturnForm] refund-finish-preview 调用失败，退款金额区置为错误态', e)
  } finally {
    refundPreviewLoading.value = false
  }
}
const refundFinishConfirmRef = ref() // 确认退款完成弹窗 Ref
const openRefundFinishConfirm = () => refundFinishConfirmRef.value.open(formData.value.id)
const handleRefundFinishSuccess = async () => {
  // 确认后重新拉取详情，刷新退款进度区；并通知列表刷新
  const id = formData.value.id
  if (id) {
    formData.value = await SaleReturnApi.getSaleReturn(id)
    await loadRefundPreview(id)
  }
  emit('success')
}

/** 计算 discountPrice、totalPrice 价格 */
watch(
  () => formData.value,
  (val) => {
    if (!val) {
      return
    }
    // 计算
    const totalPrice = val.items.reduce((prev, curr) => prev + curr.totalPrice, 0)
    const discountPrice =
      val.discountPercent != null
        ? (erpPriceMultiply(totalPrice, val.discountPercent / 100.0) ?? 0)
        : 0
    formData.value.totalPrice = totalPrice - discountPrice + val.otherPrice
  },
  { deep: true }
)

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await SaleReturnApi.getSaleReturn(id)
      // 详情：打开即按 refund-finish-preview 取三数（fail-closed，失败置错误态）
      await loadRefundPreview(id)
    } finally {
      formLoading.value = false
    }
  }
  // 加载客户列表
  customerList.value = await CustomerApi.getCustomerSimpleList()
  // 加载用户列表
  userList.value = await UserApi.getSimpleUserList()
  // 加载账户列表
  accountList.value = await AccountApi.getAccountSimpleList()
  const defaultAccount = accountList.value.find((item) => item.defaultStatus)
  if (defaultAccount) {
    formData.value.accountId = defaultAccount.id
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 打开【可退货的订单列表】弹窗 */
const saleOrderReturnEnableListRef = ref() // 可退货的订单列表 Ref
const openSaleOrderReturnEnableList = () => {
  saleOrderReturnEnableListRef.value.open()
}

const handleSaleOrderChange = (order: SaleOrderVO) => {
  // 将订单设置到退货单
  formData.value.orderId = order.id
  formData.value.orderNo = order.no
  formData.value.customerId = order.customerId
  formData.value.accountId = order.accountId
  formData.value.saleUserId = order.saleUserId
  formData.value.discountPercent = order.discountPercent ?? 0
  formData.value.remark = order.remark
  formData.value.fileUrl = order.fileUrl ?? ''
  // 将订单项设置到退货单项
  order.items.forEach((item) => {
    item.count = (item.outCount ?? 0) - (item.returnCount ?? 0)
    item.orderItemId = item.id
    item.id = undefined
  })
  formData.value.items = order.items.filter((item) => item.count > 0)
}

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  await itemFormRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as SaleReturnVO
    if (formType.value === 'create') {
      await SaleReturnApi.createSaleReturn(data)
      message.success(t('common.createSuccess'))
    } else {
      await SaleReturnApi.updateSaleReturn(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  refundPreview.value = null
  refundPreviewError.value = false
  refundPreviewLoading.value = false
  formData.value = {
    id: undefined as number | undefined,
    customerId: undefined as number | undefined,
    accountId: undefined as number | undefined,
    saleUserId: undefined as number | undefined,
    orderId: undefined as number | undefined,
    returnTime: undefined,
    remark: undefined as string | undefined,
    fileUrl: '',
    discountPercent: 0,
    discountPrice: 0,
    totalPrice: 0,
    otherPrice: 0,
    orderNo: undefined,
    items: [] as SaleOrderItemVO[],
    no: undefined,
    refundPrice: undefined,
    refundFinished: undefined,
    afterSaleType: undefined
  }
  formRef.value?.resetFields()
}
</script>

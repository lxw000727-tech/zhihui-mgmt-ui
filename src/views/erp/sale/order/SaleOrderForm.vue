<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="1080">
    <el-alert
      v-if="isDraft"
      title="AI 草稿已预填；黄色底纹表示该字段已与草稿原值不同，改回原值后标记消失。"
      type="warning"
      :closable="false"
      show-icon
      class="mb-12px"
    />
    <el-alert
      v-if="formType === 'detail' && formData.aiDraft"
      title="该订单来源：AI 起草后人工提交"
      type="warning"
      :closable="false"
      show-icon
      class="mb-12px"
    />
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
          <el-form-item label="订单单号" prop="no">
            <el-input disabled v-model="formData.no" placeholder="保存时自动生成" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="订单时间" prop="orderTime">
            <el-date-picker
              v-model="formData.orderTime"
              type="date"
              value-format="x"
              placeholder="选择订单时间"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item
            label="客户"
            prop="customerId"
            :class="{ 'ai-draft-modified': isDraftFieldModified('customerId') }"
          >
            <el-select
              v-model="formData.customerId"
              clearable
              filterable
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
          <el-form-item
            label="备注"
            prop="remark"
            :class="{ 'ai-draft-modified': isDraftFieldModified('remark') }"
          >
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
          <el-tab-pane label="订单产品清单" name="item">
            <SaleOrderItemForm
              ref="itemFormRef"
              :items="formData.items"
              :disabled="disabled"
              :draft-items="draftOriginal?.items"
            />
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
          <el-form-item label="收款优惠" prop="discountPrice">
            <el-input
              disabled
              v-model="formData.discountPrice"
              :formatter="erpPriceInputFormatter"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="优惠后金额">
            <el-input disabled v-model="formData.totalPrice" :formatter="erpPriceInputFormatter" />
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
          <el-form-item label="收取订金" prop="depositPrice">
            <el-input-number
              v-model="formData.depositPrice"
              controls-position="right"
              :min="0"
              :precision="2"
              placeholder="请输入收取订金"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <!-- 详情：来源原始单（双向跳转） -->
    <ContentWrap v-if="formType === 'detail' && traceList.length > 0">
      <div class="mb-8px text-15px font-600">来源原始单</div>
      <el-table :data="traceList" :stripe="true" size="small">
        <el-table-column label="客户单号" min-width="170">
          <template #default="scope">
            <el-link type="primary" @click="goRawOrder(scope.row.rawOrderId)">
              {{ scope.row.customerNo }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column label="版本" align="center" width="80">
          <template #default="scope">v{{ scope.row.version }}</template>
        </el-table-column>
        <el-table-column label="原始行号" align="center" prop="lineNo" width="90" />
        <el-table-column label="客户料号" prop="customerItemCode" min-width="140" />
        <el-table-column label="转换数量" align="center" prop="convertedCount" width="110" />
      </el-table>
    </ContentWrap>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading" v-if="!disabled">
        {{ isDraft ? '提交正式订单' : '确 定' }}
      </el-button>
      <el-button
        v-if="formType === 'detail' && formData.id"
        v-hasPermi="['erp:sale-order:query']"
        @click="handlePrint"
      >
        打 印
      </el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { SaleOrderApi, SaleOrderItemVO, SaleOrderVO } from '@/api/erp/sale/order'
import {
  AiSaleOrderDraftContent,
  AiSaleOrderDraftVO,
  submitAiSaleOrderDraft
} from '@/api/ai/saleOrderDraft'
import SaleOrderItemForm from './components/SaleOrderItemForm.vue'
import { CustomerApi, CustomerVO } from '@/api/erp/sale/customer'
import { AccountApi, AccountVO } from '@/api/erp/finance/account'
import { erpPriceInputFormatter, erpPriceMultiply } from '@/utils'
import * as UserApi from '@/api/system/user'
import { useRouter } from 'vue-router'
import { ROUTE_PATH } from '@/router/pathConstants'
import { RawOrderApi } from '@/api/erp/raw/order'

/** ERP 销售订单表单 */
defineOptions({ name: 'SaleOrderForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改；detail - 详情
const formData = ref<SaleOrderVO>({
  id: undefined as number | undefined,
  customerId: undefined as number | undefined,
  accountId: undefined as number | undefined,
  saleUserId: undefined as number | undefined,
  orderTime: undefined,
  remark: undefined as string | undefined,
  fileUrl: '',
  discountPercent: 0,
  discountPrice: 0,
  totalPrice: 0,
  depositPrice: 0,
  items: [] as SaleOrderItemVO[],
  no: undefined as string | undefined // 订单单号，后端返回
})
const formRules = reactive({
  customerId: [{ required: true, message: '客户不能为空', trigger: 'blur' }],
  orderTime: [{ required: true, message: '订单时间不能为空', trigger: 'blur' }]
})
const disabled = computed(() => formType.value === 'detail')
const isDraft = computed(() => formType.value === 'draft')
const draftInfo = ref<AiSaleOrderDraftVO>()
const draftOriginal = ref<AiSaleOrderDraftContent>()
const formRef = ref() // 表单 Ref
const customerList = ref<CustomerVO[]>([]) // 客户列表
const accountList = ref<AccountVO[]>([]) // 账户列表
const userList = ref<UserApi.UserVO[]>([]) // 用户列表

/** 子表的表单 */
const subTabsName = ref('item')
const itemFormRef = ref()

/** 计算 discountPrice、totalPrice 价格 */
watch(
  () => formData.value,
  (val) => {
    if (!val) {
      return
    }
    const totalPrice = val.items.reduce((prev, curr) => prev + curr.totalPrice, 0)
    const discountPrice =
      val.discountPercent != null
        ? (erpPriceMultiply(totalPrice, val.discountPercent / 100.0) ?? 0)
        : 0
    formData.value.discountPrice = discountPrice
    formData.value.totalPrice = totalPrice - discountPrice
  },
  { deep: true }
)

type RowTrace = {
  rawOrderId: number
  customerNo: string
  version: number
  lineNo: number
  customerItemCode: string
  convertedCount: number
}
const traceList = ref<RowTrace[]>([])
const router = useRouter()
const goRawOrder = (rawOrderId: number) => {
  dialogVisible.value = false
  router.push(`${ROUTE_PATH.RAW_ORDER_DETAIL}/${rawOrderId}`)
}

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  draftInfo.value = undefined
  draftOriginal.value = undefined
  resetForm()
  traceList.value = []
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await SaleOrderApi.getSaleOrder(id)
    } finally {
      formLoading.value = false
    }
    // 详情：反查来源原始单
    if (type === 'detail') {
      try {
        traceList.value = await RawOrderApi.getTraceBySaleOrder(id)
      } catch {
        traceList.value = []
      }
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
/** 打开 AI 草稿：复用新增表单，预填客户/产品行/数量/单价/备注 */
const openDraft = async (draft: AiSaleOrderDraftVO) => {
  if (draft.status === 1 && draft.submittedOrderId) {
    let orderNo = ''
    try {
      const order = await SaleOrderApi.getSaleOrder(draft.submittedOrderId)
      orderNo = order?.no || ''
    } catch {
      orderNo = ''
    }
    message.warning(`该草稿已生成正式单，单号：${orderNo || `#${draft.submittedOrderId}`}`)
    await open('detail', draft.submittedOrderId)
    return
  }
  if (draft.status === 2) {
    message.warning('该草稿正在提交中，请稍后刷新')
    return
  }
  await open('create')
  formType.value = 'draft'
  dialogTitle.value = 'AI 起草销售订单'
  draftInfo.value = draft
  draftOriginal.value = JSON.parse(JSON.stringify(draft.content || {}))
  const content = draft.content || {}
  const items = content.items || []
  formData.value.customerId = content.customerId
  formData.value.remark = content.remark
  formData.value.orderTime = Date.now() as unknown as Date
  formData.value.items = items.map((item) => {
    const count = Number(item.count || 0)
    const price = Number(item.price || 0)
    const amount = count * price
    return {
      productId: item.productId,
      productName: item.productName,
      productUnitId: item.productUnitId,
      productPrice: price,
      count,
      totalCount: count,
      totalProductPrice: amount,
      taxPercent: 0,
      taxPrice: 0,
      totalPrice: amount,
      remark: ''
    } as SaleOrderItemVO
  })
}

/** 草稿表头字段是否被人工修改 */
const isDraftFieldModified = (field: 'customerId' | 'remark') => {
  if (!isDraft.value || !draftOriginal.value) return false
  if (field === 'customerId') {
    return Number(formData.value.customerId || 0) !== Number(draftOriginal.value.customerId || 0)
  }
  return String(formData.value.remark || '') !== String(draftOriginal.value.remark || '')
}

defineExpose({ open, openDraft }) // 提供 open / openDraft 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success', 'print']) // success：保存成功；print：打印预览
/** 打印预览：交由列表页的打印组件渲染，不改变详情页展示 */
const handlePrint = () => {
  if (formData.value.id) {
    emit('print', formData.value.id)
  }
}
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  await itemFormRef.value.validate()
  if (isDraft.value) {
    await submitDraftOrder()
    return
  }
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as SaleOrderVO
    if (formType.value === 'create') {
      await SaleOrderApi.createSaleOrder(data)
      message.success(t('common.createSuccess'))
    } else {
      await SaleOrderApi.updateSaleOrder(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 提交 AI 草稿：走同轨建单接口，成功后打开正式订单详情 */
const submitDraftOrder = async () => {
  if (!draftInfo.value) return
  formLoading.value = true
  try {
    const result = await submitAiSaleOrderDraft({
      id: draftInfo.value.id,
      customerId: formData.value.customerId,
      remark: formData.value.remark,
      items: formData.value.items.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        productUnitId: item.productUnitId,
        count: item.count,
        price: item.productPrice
      }))
    })
    const displayNo = result.orderNo || `#${result.orderId}`
    if (result.duplicated) {
      message.warning(`该草稿已生成正式单 ${displayNo}，未重复创建`)
    } else {
      message.success(`已生成正式单 ${displayNo}`)
    }
    emit('success')
    await open('detail', result.orderId)
  } catch {
    // 全局请求层已展示后端校验文案
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined as number | undefined,
    customerId: undefined as number | undefined,
    accountId: undefined as number | undefined,
    saleUserId: undefined as number | undefined,
    orderTime: undefined,
    remark: undefined as string | undefined,
    fileUrl: '',
    discountPercent: 0,
    discountPrice: 0,
    totalPrice: 0,
    depositPrice: 0,
    items: [] as SaleOrderItemVO[],
    no: undefined
  }
  formRef.value?.resetFields()
}
</script>

<style lang="scss" scoped>
.ai-draft-modified {
  padding: 2px 6px;
  background: var(--el-color-warning-light-9);
  border-radius: 8px;
}
</style>

<!-- 平台定制 · C2 原始订单：行级转换（拆转）
  契约 POST /erp/raw-order/convert：rawOrderId + idempotencyKey + 行级数量/成交价；
  缺价、客户冻结、超转等校验全部由后端执行，前端原样展示后端报错。
-->
<template>
  <Dialog v-model="dialogVisible" title="转换生成销售订单" width="1080px">
    <el-alert
      type="warning"
      :closable="false"
      show-icon
      title="成交单价必须填写且大于 0（不使用客户参考价兜底）；缺价/客户冻结/超转由后端拦截并返回原因。"
      class="mb-12px"
    />
    <el-form v-loading="loading" :model="formData" label-width="100px">
      <el-row :gutter="16">
        <el-col :span="8">
          <el-form-item label="下单时间" required>
            <el-date-picker
              v-model="formData.orderTime"
              type="datetime"
              value-format="x"
              placeholder="选择下单时间"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="结算账户">
            <el-select v-model="formData.accountId" clearable filterable placeholder="选填" class="!w-1/1">
              <el-option v-for="item in accountList" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="销售员">
            <el-select v-model="formData.saleUserId" clearable filterable placeholder="选填" class="!w-1/1">
              <el-option
                v-for="item in userList"
                :key="item.id"
                :label="item.nickname"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="优惠率（%）">
            <el-input-number
              v-model="formData.discountPercent"
              :min="0"
              :max="100"
              :precision="2"
              controls-position="right"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-form-item label="备注">
            <el-input v-model="formData.remark" placeholder="选填（默认记录 原始单转换 + 客户单号）" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-table :data="rows" :stripe="true" size="small" show-overflow-tooltip>
        <el-table-column label="行号" align="center" width="70">
          <template #default="scope">{{ scope.row.lineNo }}</template>
        </el-table-column>
        <el-table-column label="客户料号" prop="customerItemCode" min-width="140" />
        <el-table-column label="内部物料" prop="productName" min-width="170">
          <template #default="scope">{{ scope.row.productName || '未匹配' }}</template>
        </el-table-column>
        <el-table-column label="剩余可转" align="center" width="110">
          <template #default="scope">{{ scope.row.remainingQuantity }}</template>
        </el-table-column>
        <el-table-column label="本次转换量" align="center" width="150">
          <template #default="scope">
            <el-input-number
              v-model="scope.row.quantity"
              :min="0"
              :max="Number(scope.row.remainingQuantity || 0)"
              :precision="4"
              controls-position="right"
              class="!w-130px"
            />
          </template>
        </el-table-column>
        <el-table-column label="成交单价" align="center" width="150">
          <template #default="scope">
            <el-input-number
              v-model="scope.row.productPrice"
              :min="0"
              :precision="4"
              controls-position="right"
              placeholder="必填"
              class="!w-130px"
            />
          </template>
        </el-table-column>
        <el-table-column label="税率（%）" align="center" width="130">
          <template #default="scope">
            <el-input-number
              v-model="scope.row.taxPercent"
              :min="0"
              :max="100"
              :precision="2"
              controls-position="right"
              class="!w-110px"
            />
          </template>
        </el-table-column>
        <el-table-column label="行备注" min-width="140">
          <template #default="scope">
            <el-input v-model="scope.row.remark" placeholder="选填" />
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!loading && rows.length === 0" description="没有可转换的剩余行" :image-size="60" />
    </el-form>
    <template #footer>
      <el-button type="primary" :loading="formLoading" :disabled="rows.length === 0" @click="submitForm">
        确认转换
      </el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { AccountApi, AccountVO } from '@/api/erp/finance/account'
import * as UserApi from '@/api/system/user'
import { SaleOrderApi } from '@/api/erp/sale/order'
import { RawOrderApi, RawOrderItemVO, RawOrderVO } from '@/api/erp/raw/order'

defineOptions({ name: 'RawOrderConvertDialog' })

const message = useMessage()
const emit = defineEmits(['success'])

interface ConvertRow {
  rawItemId: number
  lineNo: number
  customerItemCode: string
  productName?: string
  remainingQuantity: number
  quantity: number
  productPrice?: number
  taxPercent?: number
  remark?: string
}

const dialogVisible = ref(false)
const loading = ref(false)
const formLoading = ref(false)
const accountList = ref<AccountVO[]>([])
const userList = ref<UserApi.UserVO[]>([])
const rows = ref<ConvertRow[]>([])
const rawOrderId = ref<number>()
const idempotencyKey = ref('')

const formData = reactive({
  orderTime: Date.now() as number | undefined,
  accountId: undefined as number | undefined,
  saleUserId: undefined as number | undefined,
  discountPercent: 0,
  remark: ''
})

const newKey = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `raw-${Date.now()}-${Math.random().toString(36).slice(2)}`

const open = async (rawOrder: RawOrderVO) => {
  rawOrderId.value = rawOrder.id
  idempotencyKey.value = newKey()
  formData.orderTime = Date.now()
  formData.accountId = undefined
  formData.saleUserId = undefined
  formData.discountPercent = 0
  formData.remark = ''
  rows.value = (rawOrder.items || [])
    .filter(
      (item: RawOrderItemVO) =>
        Number(item.remainingQuantity || 0) > 0 && item.status !== 3 && item.status !== 4
    )
    .map((item: RawOrderItemVO) => ({
      rawItemId: item.id,
      lineNo: item.lineNo,
      customerItemCode: item.customerItemCode,
      productName: item.productName,
      remainingQuantity: Number(item.remainingQuantity || 0),
      quantity: Number(item.remainingQuantity || 0),
      productPrice: undefined,
      taxPercent: 13,
      remark: ''
    }))
  dialogVisible.value = true
  loading.value = true
  try {
    if (accountList.value.length === 0) {
      accountList.value = await AccountApi.getAccountSimpleList()
    }
    if (userList.value.length === 0) {
      userList.value = await UserApi.getSimpleUserList()
    }
  } finally {
    loading.value = false
  }
}
defineExpose({ open })

const submitForm = async () => {
  if (!rawOrderId.value) return
  if (!formData.orderTime) {
    message.warning('请选择下单时间')
    return
  }
  const items = rows.value.filter((row) => Number(row.quantity || 0) > 0)
  if (items.length === 0) {
    message.warning('请填写至少一行的转换数量')
    return
  }
  formLoading.value = true
  try {
    const saleOrderId = await RawOrderApi.convert({
      rawOrderId: rawOrderId.value,
      idempotencyKey: idempotencyKey.value,
      orderTime: formData.orderTime,
      accountId: formData.accountId,
      saleUserId: formData.saleUserId,
      discountPercent: formData.discountPercent,
      remark: formData.remark || undefined,
      items: items.map((row) => ({
        rawItemId: row.rawItemId,
        quantity: row.quantity,
        productPrice: row.productPrice as number,
        taxPercent: row.taxPercent,
        remark: row.remark || undefined
      }))
    })
    let orderNo = ''
    try {
      const saleOrder = await SaleOrderApi.getSaleOrder(saleOrderId)
      orderNo = saleOrder?.no || ''
    } catch {
      // 单号回显失败不影响转换结果
    }
    message.success(orderNo ? `已生成销售订单 ${orderNo}` : `已生成销售订单（id=${saleOrderId}）`)
    dialogVisible.value = false
    emit('success', { saleOrderId, orderNo })
  } finally {
    formLoading.value = false
  }
}
</script>
<!-- 拓普定制 · C2 原始订单：手工录入 / 受控修正
  接收 POST /erp/raw-order/receive；修正 PUT /erp/raw-order/revise（生成新版本快照，附件不可变）。
-->
<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="1280px">
    <el-form ref="formRef" v-loading="formLoading" :model="formData" :rules="formRules" label-width="100px">
      <el-row :gutter="16">
        <el-col :span="8">
          <el-form-item label="客户" prop="customerId">
            <el-select
              v-model="formData.customerId"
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
          <el-form-item label="客户单号" prop="customerNo">
            <el-input v-model="formData.customerNo" placeholder="客户原始单号" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="单据类型" prop="docType">
            <el-select v-model="formData.docType" class="!w-1/1">
              <el-option
                v-for="(label, value) in RAW_ORDER_DOC_TYPE_LABELS"
                :key="value"
                :label="label"
                :value="Number(value)"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="来源渠道" prop="sourceChannel">
            <el-input v-model="formData.sourceChannel" placeholder="如 邮件 / 传真 / 手工" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="接收时间" prop="receivedTime">
            <el-date-picker
              v-model="formData.receivedTime"
              type="datetime"
              value-format="x"
              placeholder="选择接收时间"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="原文件附件">
            <UploadFile
              v-model="formData.fileUrl"
              :limit="1"
              :is-show-tip="false"
              :disabled="formType === 'revise'"
            />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="备注">
            <el-input v-model="formData.remark" type="textarea" :rows="2" placeholder="选填" />
          </el-form-item>
        </el-col>
      </el-row>

      <div class="mb-8px flex items-center justify-between">
        <div class="text-15px font-600">明细行</div>
        <el-button type="primary" plain @click="addRow">
          <Icon icon="ep:plus" class="mr-5px" /> 添加行
        </el-button>
      </div>
      <el-table :data="formData.items" :stripe="true" size="small" show-overflow-tooltip>
        <el-table-column label="行号" align="center" width="70">
          <template #default="scope">{{ scope.row.lineNo ?? scope.$index + 1 }}</template>
        </el-table-column>
        <el-table-column label="客户料号" min-width="160">
          <template #default="scope">
            <el-input v-model="scope.row.customerItemCode" placeholder="客户料号原文" />
          </template>
        </el-table-column>
        <el-table-column label="内部物料" min-width="220">
          <template #default="scope">
            <el-select
              v-model="scope.row.productId"
              filterable
              clearable
              placeholder="选择内部物料"
              class="!w-1/1"
              @change="(val) => handleProductChange(scope.row, val)"
            >
              <el-option
                v-for="item in productList"
                :key="item.id"
                :label="`${item.name}（${item.barCode || '-'}）`"
                :value="item.id"
              />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="对照" align="center" width="80">
          <template #default="scope">
            <el-button
              link
              type="primary"
              :disabled="!formData.customerId"
              @click="openMatch(scope.row)"
            >
              匹配
            </el-button>
          </template>
        </el-table-column>
        <el-table-column label="数量" align="center" width="150">
          <template #default="scope">
            <el-input-number
              v-model="scope.row.quantity"
              :min="0.0001"
              :precision="4"
              controls-position="right"
              class="!w-130px"
            />
          </template>
        </el-table-column>
        <el-table-column label="客户参考价" align="center" width="150">
          <template #default="scope">
            <el-input-number
              v-model="scope.row.customerPrice"
              :min="0"
              :precision="4"
              controls-position="right"
              class="!w-130px"
            />
          </template>
        </el-table-column>
        <el-table-column label="交付日期" align="center" width="150">
          <template #default="scope">
            <el-date-picker
              v-model="scope.row.deliveryDate"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="选择日期"
              class="!w-135px"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="70">
          <template #default="scope">
            <el-button link type="danger" @click="removeRow(scope.$index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
    <template #footer>
      <el-button type="primary" :loading="formLoading" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>

    <RawItemMatchDialog ref="matchRef" @select="handleMatchSelect" />
  </Dialog>
</template>

<script setup lang="ts">
import { CustomerApi, CustomerVO } from '@/api/erp/sale/customer'
import { ProductApi, ProductVO } from '@/api/erp/product/product'
import {
  RawOrderApi,
  RawOrderItemVO,
  RawOrderVO,
  RAW_ORDER_DOC_TYPE,
  RAW_ORDER_DOC_TYPE_LABELS
} from '@/api/erp/raw/order'
import RawItemMatchDialog from './RawItemMatchDialog.vue'

defineOptions({ name: 'RawOrderFormDialog' })

const message = useMessage()
const emit = defineEmits(['success'])

interface ItemRow {
  id?: number
  lineNo?: number
  customerItemCode?: string
  productId?: number
  productName?: string
  quantity: number
  customerPrice?: number
  deliveryDate?: string
}

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formType = ref<'create' | 'revise'>('create')
const formLoading = ref(false)
const formRef = ref()
const customerList = ref<CustomerVO[]>([])
const productList = ref<ProductVO[]>([])

const formData = reactive({
  id: undefined as number | undefined,
  customerId: undefined as number | undefined,
  customerNo: '',
  docType: RAW_ORDER_DOC_TYPE.REQUISITION_PLAN as number,
  sourceChannel: '',
  fileUrl: '',
  receivedTime: undefined as number | undefined,
  remark: '',
  expectedVersion: undefined as number | undefined,
  items: [] as ItemRow[]
})

const formRules = {
  customerId: [{ required: true, message: '请选择客户', trigger: 'change' }],
  customerNo: [{ required: true, message: '客户单号不能为空', trigger: 'blur' }],
  docType: [{ required: true, message: '请选择单据类型', trigger: 'change' }]
}

const resetForm = () => {
  formData.id = undefined
  formData.customerId = undefined
  formData.customerNo = ''
  formData.docType = RAW_ORDER_DOC_TYPE.REQUISITION_PLAN
  formData.sourceChannel = ''
  formData.fileUrl = ''
  formData.receivedTime = Date.now()
  formData.remark = ''
  formData.expectedVersion = undefined
  formData.items = []
  formRef.value?.clearValidate()
}

const addRow = () => {
  formData.items.push({ quantity: 1, lineNo: formData.items.length + 1 })
}

const removeRow = (index: number) => {
  formData.items.splice(index, 1)
}

const handleProductChange = (row: ItemRow, productId?: number) => {
  const product = productList.value.find((item) => item.id === productId)
  row.productName = product?.name
}

const matchRef = ref()
const matchRow = ref<ItemRow>()
const openMatch = (row: ItemRow) => {
  matchRow.value = row
  matchRef.value.open({
    customerId: formData.customerId,
    customerItemCode: row.customerItemCode || ''
  })
}
const handleMatchSelect = (hit: { productId: number; productName: string }) => {
  if (!matchRow.value) return
  matchRow.value.productId = hit.productId
  matchRow.value.productName = hit.productName
}

const open = async (type: 'create' | 'revise', detail?: RawOrderVO) => {
  formType.value = type
  dialogTitle.value = type === 'create' ? '录入原始订单' : `修正原始订单（v${detail?.version}）`
  resetForm()
  if (type === 'revise' && detail) {
    formData.id = detail.id
    formData.customerId = detail.customerId
    formData.customerNo = detail.customerNo
    formData.docType = detail.docType
    formData.sourceChannel = detail.sourceChannel || ''
    formData.fileUrl = detail.fileUrl || ''
    formData.receivedTime = detail.receivedTime
    formData.remark = detail.remark || ''
    formData.expectedVersion = detail.version
    formData.items = (detail.items || []).map((item) => ({
      id: item.id,
      lineNo: item.lineNo,
      customerItemCode: item.customerItemCode,
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      customerPrice: item.customerPrice,
      deliveryDate: formatDeliveryDate(item.deliveryDate)
    }))
  }
  dialogVisible.value = true
  if (customerList.value.length === 0) {
    customerList.value = await CustomerApi.getCustomerSimpleList()
  }
  if (productList.value.length === 0) {
    productList.value = await ProductApi.getProductSimpleList()
  }
}
defineExpose({ open })

const formatDeliveryDate = (value: RawOrderItemVO['deliveryDate']): string | undefined => {
  if (!value) return undefined
  if (Array.isArray(value)) {
    const [year, month, day] = value
    return `${year}-${String(month ?? 1).padStart(2, '0')}-${String(day ?? 1).padStart(2, '0')}`
  }
  return String(value).slice(0, 10)
}

const submitForm = async () => {
  await formRef.value.validate()
  if (formData.items.length === 0) {
    message.warning('请至少添加一行明细')
    return
  }
  const invalid = formData.items.find((item) => !item.quantity || item.quantity <= 0)
  if (invalid) {
    message.warning('明细行数量必须大于 0')
    return
  }
  formLoading.value = true
  try {
    const payload = {
      id: formData.id,
      customerId: formData.customerId!,
      customerNo: formData.customerNo,
      docType: formData.docType,
      sourceChannel: formData.sourceChannel || undefined,
      fileUrl: formData.fileUrl || undefined,
      receivedTime: formData.receivedTime,
      remark: formData.remark || undefined,
      expectedVersion: formData.expectedVersion,
      items: formData.items.map((item, index) => ({
        id: item.id,
        lineNo: item.lineNo ?? index + 1,
        customerItemCode: item.customerItemCode || undefined,
        productId: item.productId,
        quantity: item.quantity,
        customerPrice: item.customerPrice,
        deliveryDate: item.deliveryDate
      }))
    }
    if (formType.value === 'create') {
      await RawOrderApi.receive(payload)
      message.success('原始订单已接收')
    } else {
      await RawOrderApi.revise(payload)
      message.success('已生成新版本快照')
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}
</script>
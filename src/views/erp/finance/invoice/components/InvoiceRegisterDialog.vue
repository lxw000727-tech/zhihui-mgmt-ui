<!-- 拓普定制 · 第⑤项 开票管理：蓝字发票登记弹窗
  契约：POST /erp/finance-invoice/create-blue（金额合计须等于不含税+税额；超单据金额由后端拦截）
-->
<template>
  <Dialog v-model="dialogVisible" title="登记发票" width="620px">
    <el-form ref="formRef" v-loading="formLoading" :model="formData" :rules="formRules" label-width="110px">
      <el-form-item label="业务单据">
        <el-input :model-value="bizNo" disabled />
      </el-form-item>
      <el-form-item label="发票类型">
        <el-input :model-value="invoiceTypeLabel" disabled />
      </el-form-item>
      <el-form-item label="可开余额">
        <el-input :model-value="erpPriceInputFormatter(remaining)" disabled />
      </el-form-item>
      <el-form-item label="发票号码" prop="invoiceNo">
        <el-input v-model="formData.invoiceNo" placeholder="请输入发票号码" />
      </el-form-item>
      <el-form-item label="发票代码" prop="invoiceCode">
        <el-input v-model="formData.invoiceCode" placeholder="选填" />
      </el-form-item>
      <el-form-item label="开票日期" prop="issueDate">
        <el-date-picker
          v-model="formData.issueDate"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="选择开票日期"
          class="!w-1/1"
        />
      </el-form-item>
      <el-form-item label="不含税金额" prop="amountWithoutTax">
        <el-input-number
          v-model="formData.amountWithoutTax"
          :min="0"
          :precision="2"
          :step="100"
          controls-position="right"
          class="!w-1/1"
        />
      </el-form-item>
      <el-form-item label="税额" prop="taxAmount">
        <el-input-number
          v-model="formData.taxAmount"
          :min="0"
          :precision="2"
          :step="10"
          controls-position="right"
          class="!w-1/1"
        />
      </el-form-item>
      <el-form-item label="价税合计">
        <el-input :model-value="erpPriceInputFormatter(totalAmount)" disabled />
      </el-form-item>
      <el-alert
        v-if="overRemaining"
        type="warning"
        :closable="false"
        show-icon
        title="登记金额超过未开票金额，提交后后端将拒绝并返回原因"
        class="mb-10px"
      />
      <el-form-item label="发票附件" prop="fileUrl">
        <UploadFile v-model="formData.fileUrl" :limit="1" :is-show-tip="false" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :rows="2" placeholder="选填" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button type="primary" :loading="formLoading" @click="submitForm" v-hasPermi="['erp:finance-invoice:create']">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { erpPriceInputFormatter } from '@/utils'
import {
  FinanceInvoiceApi,
  FINANCE_INVOICE_BIZ_TYPE,
  FINANCE_INVOICE_TYPE,
  FINANCE_INVOICE_TYPE_LABELS
} from '@/api/erp/finance/invoice'

/** 蓝字发票登记 */
defineOptions({ name: 'InvoiceRegisterDialog' })

const message = useMessage()
const emit = defineEmits(['success'])

const dialogVisible = ref(false)
const formLoading = ref(false)
const formRef = ref()
const bizType = ref<number>(FINANCE_INVOICE_BIZ_TYPE.SALE_OUT)
const bizId = ref<number>()
const bizNo = ref('')
const partyId = ref<number>()
const partyName = ref<string>()
const remaining = ref(0)

const invoiceType = computed(() =>
  bizType.value === FINANCE_INVOICE_BIZ_TYPE.SALE_OUT
    ? FINANCE_INVOICE_TYPE.OUTPUT
    : FINANCE_INVOICE_TYPE.INPUT
)
const invoiceTypeLabel = computed(() => FINANCE_INVOICE_TYPE_LABELS[invoiceType.value] ?? '-')

const formData = reactive({
  invoiceNo: '',
  invoiceCode: '',
  issueDate: '',
  amountWithoutTax: 0,
  taxAmount: 0,
  fileUrl: '',
  remark: ''
})
const formRules = {
  invoiceNo: [{ required: true, message: '发票号码不能为空', trigger: 'blur' }],
  issueDate: [{ required: true, message: '开票日期不能为空', trigger: 'change' }],
  amountWithoutTax: [{ required: true, message: '不含税金额不能为空', trigger: 'blur' }],
  taxAmount: [{ required: true, message: '税额不能为空', trigger: 'blur' }]
}

const totalAmount = computed(() =>
  Number(((formData.amountWithoutTax || 0) + (formData.taxAmount || 0)).toFixed(2))
)
const overRemaining = computed(() => totalAmount.value - (remaining.value || 0) > 0.01)

interface InvoiceRegisterPayload {
  bizType: number
  bizId: number
  bizNo?: string
  partyId?: number
  partyName?: string
  remaining: number
}

/** 打开弹窗：由单据详情带入业务类型、单据与可开余额 */
const open = (payload: InvoiceRegisterPayload) => {
  bizType.value = payload.bizType
  bizId.value = payload.bizId
  bizNo.value = payload.bizNo || ''
  partyId.value = payload.partyId
  partyName.value = payload.partyName
  remaining.value = payload.remaining ?? 0
  formData.invoiceNo = ''
  formData.invoiceCode = ''
  formData.issueDate = ''
  formData.amountWithoutTax = Math.max(remaining.value, 0)
  formData.taxAmount = 0
  formData.fileUrl = ''
  formData.remark = ''
  dialogVisible.value = true
  formRef.value?.clearValidate()
}
defineExpose({ open })

const submitForm = async () => {
  await formRef.value.validate()
  if (!bizId.value) {
    return
  }
  formLoading.value = true
  try {
    await FinanceInvoiceApi.createBlueInvoice({
      invoiceType: invoiceType.value,
      invoiceNo: formData.invoiceNo,
      invoiceCode: formData.invoiceCode || undefined,
      issueDate: formData.issueDate,
      bizType: bizType.value,
      bizId: bizId.value,
      partyId: partyId.value,
      partyName: partyName.value,
      amountWithoutTax: formData.amountWithoutTax,
      taxAmount: formData.taxAmount,
      totalAmount: totalAmount.value,
      fileUrl: formData.fileUrl || undefined,
      remark: formData.remark || undefined
    })
    message.success('发票登记成功')
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}
</script>
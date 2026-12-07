<!-- 平台定制 · 第⑤项 开票管理：红字发票登记弹窗
  入口：退款单详情 invoiceRedFlag=1（待红冲）。
  契约：POST /erp/finance-invoice/create-red（originalInvoiceId 须为未作废蓝字票；refundId 须退款成功）。
  关联策略：先按退款单 orderNo 找出库单→对应蓝字发票；找不到再按退款单客户兜底。
-->
<template>
  <Dialog v-model="dialogVisible" title="登记红字发票" width="640px">
    <el-form ref="formRef" v-loading="loading" :model="formData" :rules="formRules" label-width="110px">
      <el-form-item label="退款单号">
        <el-input :model-value="refund?.no" disabled />
      </el-form-item>
      <el-form-item label="客户">
        <el-input :model-value="refund?.customerName" disabled />
      </el-form-item>
      <el-form-item label="原蓝字发票" prop="originalInvoiceId">
        <el-select
          v-model="formData.originalInvoiceId"
          filterable
          clearable
          placeholder="请选择要红冲的蓝字发票"
          class="!w-1/1"
        >
          <el-option
            v-for="item in originalOptions"
            :key="item.id"
            :label="`${item.invoiceNo}（${item.bizNo || '-'}，价税 ${erpPriceInputFormatter(item.totalAmount)}）`"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-alert
        v-if="!loading && originalOptions.length === 0"
        type="warning"
        :closable="false"
        show-icon
        title="未找到可红冲的蓝字发票：需该退款单关联订单存在未作废的蓝字销项发票"
        class="mb-12px"
      />
      <el-form-item label="发票号码" prop="invoiceNo">
        <el-input v-model="formData.invoiceNo" placeholder="请输入红字发票号码" />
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
  FinanceInvoiceVO,
  FINANCE_INVOICE_BIZ_TYPE,
  FINANCE_INVOICE_STATUS,
  FINANCE_INVOICE_TYPE
} from '@/api/erp/finance/invoice'
import { SaleRefundVO } from '@/api/erp/sale/refund'
import { SaleOutApi } from '@/api/erp/sale/out'

/** 红字发票登记 */
defineOptions({ name: 'RedInvoiceRegisterDialog' })

const message = useMessage()
const emit = defineEmits(['success'])

const dialogVisible = ref(false)
const loading = ref(false)
const formLoading = ref(false)
const formRef = ref()
const refund = ref<SaleRefundVO>()
const originalOptions = ref<FinanceInvoiceVO[]>([])

const formData = reactive({
  originalInvoiceId: undefined as number | undefined,
  invoiceNo: '',
  invoiceCode: '',
  issueDate: '',
  amountWithoutTax: 0,
  taxAmount: 0,
  fileUrl: '',
  remark: ''
})
const formRules = {
  originalInvoiceId: [{ required: true, message: '请选择原蓝字发票', trigger: 'change' }],
  invoiceNo: [{ required: true, message: '发票号码不能为空', trigger: 'blur' }],
  issueDate: [{ required: true, message: '开票日期不能为空', trigger: 'change' }],
  amountWithoutTax: [{ required: true, message: '不含税金额不能为空', trigger: 'blur' }],
  taxAmount: [{ required: true, message: '税额不能为空', trigger: 'blur' }]
}
const totalAmount = computed(() =>
  Number(((formData.amountWithoutTax || 0) + (formData.taxAmount || 0)).toFixed(2))
)

const pushBlueInvoices = (target: FinanceInvoiceVO[], rows: FinanceInvoiceVO[]) => {
  rows.forEach((row) => {
    if (row.isRed === 0 && row.status === FINANCE_INVOICE_STATUS.NORMAL) {
      if (!target.some((item) => item.id === row.id)) {
        target.push(row)
      }
    }
  })
}

/** 按退款单关联订单逐张出库单找蓝字发票，找不到再按客户兜底 */
const loadOriginalInvoices = async (data: SaleRefundVO) => {
  originalOptions.value = []
  if (data.orderNo) {
    const outPage = await SaleOutApi.getSaleOutPage({
      pageNo: 1,
      pageSize: 100,
      orderNo: data.orderNo
    })
    for (const out of outPage?.list || []) {
      const invoicePage = await FinanceInvoiceApi.getInvoicePage({
        pageNo: 1,
        pageSize: 100,
        bizType: FINANCE_INVOICE_BIZ_TYPE.SALE_OUT,
        bizId: out.id
      })
      pushBlueInvoices(originalOptions.value, invoicePage?.list || [])
    }
  }
  if (originalOptions.value.length === 0 && data.customerId) {
    const invoicePage = await FinanceInvoiceApi.getInvoicePage({
      pageNo: 1,
      pageSize: 100,
      invoiceType: FINANCE_INVOICE_TYPE.OUTPUT,
      isRed: 0,
      status: FINANCE_INVOICE_STATUS.NORMAL
    })
    pushBlueInvoices(
      originalOptions.value,
      (invoicePage?.list || []).filter((item) => item.partyId === data.customerId)
    )
  }
}

/** 打开弹窗（由退款单详情带入关联） */
const open = async (data: SaleRefundVO) => {
  refund.value = data
  formData.originalInvoiceId = undefined
  formData.invoiceNo = ''
  formData.invoiceCode = ''
  formData.issueDate = ''
  formData.amountWithoutTax = data.refundPrice ?? 0
  formData.taxAmount = 0
  formData.fileUrl = ''
  formData.remark = ''
  dialogVisible.value = true
  formRef.value?.clearValidate()
  loading.value = true
  try {
    await loadOriginalInvoices(data)
    if (originalOptions.value.length === 1) {
      formData.originalInvoiceId = originalOptions.value[0].id
    }
  } finally {
    loading.value = false
  }
}
defineExpose({ open })

const submitForm = async () => {
  await formRef.value.validate()
  if (!refund.value?.id || !formData.originalInvoiceId) {
    return
  }
  formLoading.value = true
  try {
    await FinanceInvoiceApi.createRedInvoice({
      invoiceNo: formData.invoiceNo,
      invoiceCode: formData.invoiceCode || undefined,
      issueDate: formData.issueDate,
      originalInvoiceId: formData.originalInvoiceId,
      refundId: refund.value.id,
      amountWithoutTax: formData.amountWithoutTax,
      taxAmount: formData.taxAmount,
      totalAmount: totalAmount.value,
      fileUrl: formData.fileUrl || undefined,
      remark: formData.remark || undefined
    })
    message.success('红字发票登记成功，退款单红冲标记已更新为「已红冲」')
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}
</script>
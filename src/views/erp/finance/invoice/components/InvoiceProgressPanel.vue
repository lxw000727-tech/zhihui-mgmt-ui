<!-- 拓普定制 · 第⑤项 开票管理：单据「开票进度」区块
  用于销售出库 / 采购入库详情：应开 = 单据价税合计；已开 = 正常状态发票价税合计之和（红字为负）；
  未开 = 应开 − 已开。数据源 GET /erp/finance-invoice/page?bizType=&bizId=
-->
<template>
  <ContentWrap>
    <div class="mb-10px flex items-center justify-between">
      <div class="text-16px font-600">开票进度</div>
      <div class="flex items-center gap-8px">
        <el-button :loading="loading" @click="loadInvoices">
          <Icon icon="ep:refresh" class="mr-5px" /> 刷新
        </el-button>
        <el-button type="primary" @click="openRegister" v-hasPermi="['erp:finance-invoice:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 登记发票
        </el-button>
      </div>
    </div>
    <el-descriptions :column="4" border v-loading="loading" class="mb-12px">
      <el-descriptions-item label="应开金额">
        {{ erpPriceInputFormatter(amountDue) }}
      </el-descriptions-item>
      <el-descriptions-item label="已开金额">
        <span :class="invoiced > amountDue + 0.01 ? 'text-red-500 font-600' : 'font-600'">
          {{ erpPriceInputFormatter(invoiced) }}
        </span>
      </el-descriptions-item>
      <el-descriptions-item label="未开金额">
        <span :class="uninvoiced < -0.01 ? 'text-red-500 font-600' : 'font-600'">
          {{ erpPriceInputFormatter(uninvoiced) }}
        </span>
      </el-descriptions-item>
      <el-descriptions-item label="开票比例">
        <el-progress :percentage="progressPercent" :stroke-width="12" />
      </el-descriptions-item>
    </el-descriptions>
    <el-table :data="invoiceList" :stripe="true" :show-overflow-tooltip="true" size="small">
      <el-table-column label="发票号码" prop="invoiceNo" min-width="150" />
      <el-table-column label="类型" align="center" width="130">
        <template #default="scope">
          <el-tag :type="scope.row.isRed === 1 ? 'danger' : 'success'" size="small">
            {{ scope.row.isRed === 1 ? '红字' : '蓝字' }}{{ FINANCE_INVOICE_TYPE_LABELS[scope.row.invoiceType] }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="开票日期" align="center" width="110">
        <template #default="scope">{{ formatInvoiceDate(scope.row.issueDate) }}</template>
      </el-table-column>
      <el-table-column label="不含税金额" align="center" width="120">
        <template #default="scope">{{ erpPriceInputFormatter(scope.row.amountWithoutTax) }}</template>
      </el-table-column>
      <el-table-column label="税额" align="center" width="110">
        <template #default="scope">{{ erpPriceInputFormatter(scope.row.taxAmount) }}</template>
      </el-table-column>
      <el-table-column label="价税合计" align="center" width="120">
        <template #default="scope">
          <span class="font-600">{{ erpPriceInputFormatter(scope.row.totalAmount) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" width="90">
        <template #default="scope">
          <el-tag :type="scope.row.status === 1 ? 'info' : 'success'" size="small">
            {{ FINANCE_INVOICE_STATUS_LABELS[scope.row.status] ?? scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" min-width="120">
        <template #default="scope">{{ scope.row.remark || '-' }}</template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="80" fixed="right">
        <template #default="scope">
          <el-button
            link
            type="danger"
            v-hasPermi="['erp:finance-invoice:update']"
            :disabled="scope.row.status === 1"
            @click="handleVoid(scope.row)"
          >
            作废
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-empty v-if="!loading && invoiceList.length === 0" description="暂无发票记录" :image-size="60" />

    <InvoiceRegisterDialog ref="registerRef" @success="loadInvoices" />
  </ContentWrap>
</template>

<script setup lang="ts">
import { erpPriceInputFormatter } from '@/utils'
import {
  FinanceInvoiceApi,
  FinanceInvoiceVO,
  FINANCE_INVOICE_STATUS_LABELS,
  FINANCE_INVOICE_TYPE_LABELS,
  formatInvoiceDate
} from '@/api/erp/finance/invoice'
import InvoiceRegisterDialog from './InvoiceRegisterDialog.vue'

/** 单据开票进度 */
defineOptions({ name: 'InvoiceProgressPanel' })

const props = defineProps<{
  bizType: number
  bizId: number
  bizNo?: string
  partyId?: number
  partyName?: string
  amountDue: number
}>()

const message = useMessage()
const loading = ref(false)
const invoiceList = ref<FinanceInvoiceVO[]>([])
const registerRef = ref()

const round2 = (value: number) => Number((value || 0).toFixed(2))
const invoiced = computed(() =>
  round2(
    invoiceList.value
      .filter((item) => item.status === 0)
      .reduce((sum, item) => sum + Number(item.totalAmount || 0), 0)
  )
)
const uninvoiced = computed(() => round2(Number(props.amountDue || 0) - invoiced.value))
const progressPercent = computed(() => {
  if (!props.amountDue) {
    return 0
  }
  const percent = (invoiced.value / Number(props.amountDue)) * 100
  return Math.min(100, Math.max(0, Math.round(percent)))
})

const loadInvoices = async () => {
  if (!props.bizId) {
    return
  }
  loading.value = true
  try {
    const data = await FinanceInvoiceApi.getInvoicePage({
      pageNo: 1,
      pageSize: 100,
      bizType: props.bizType,
      bizId: props.bizId
    })
    invoiceList.value = data.list || []
  } finally {
    loading.value = false
  }
}

const openRegister = () => {
  registerRef.value.open({
    bizType: props.bizType,
    bizId: props.bizId,
    bizNo: props.bizNo,
    partyId: props.partyId,
    partyName: props.partyName,
    remaining: uninvoiced.value
  })
}

const handleVoid = async (row: FinanceInvoiceVO) => {
  await message.confirm(`确认作废发票「${row.invoiceNo}」吗？`)
  await FinanceInvoiceApi.voidInvoice(row.id)
  message.success('发票已作废')
  await loadInvoices()
}

watch(
  () => props.bizId,
  () => loadInvoices()
)

onMounted(loadInvoices)
</script>
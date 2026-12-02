<!-- 拓普定制 · 第⑤项 开票管理：发票列表页
  契约：GET /erp/finance-invoice/page（invoiceType / bizType / invoiceNo / isRed / status / issueDate 区间 / counterpartyId）
  counterpartyId：销项=客户编号，进项=供应商编号（对应后端 party_id）
-->
<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="80px">
      <el-form-item label="发票类型" prop="invoiceType">
        <el-select
          v-model="queryParams.invoiceType"
          clearable
          placeholder="请选择发票类型"
          class="!w-160px"
          @change="handleInvoiceTypeChange"
        >
          <el-option
            v-for="(label, value) in FINANCE_INVOICE_TYPE_LABELS"
            :key="value"
            :label="label"
            :value="Number(value)"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="业务类型" prop="bizType">
        <el-select v-model="queryParams.bizType" clearable placeholder="请选择业务类型" class="!w-160px">
          <el-option
            v-for="(label, value) in FINANCE_INVOICE_BIZ_TYPE_LABELS"
            :key="value"
            :label="label"
            :value="Number(value)"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="发票号码" prop="invoiceNo">
        <el-input
          v-model="queryParams.invoiceNo"
          clearable
          placeholder="请输入发票号码"
          class="!w-200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="往来方" prop="counterpartyId">
        <el-select
          v-model="queryParams.counterpartyId"
          clearable
          filterable
          :disabled="queryParams.invoiceType == null"
          :placeholder="queryParams.invoiceType == null ? '请先选择发票类型' : '请选择往来方'"
          class="!w-220px"
        >
          <el-option
            v-for="item in counterpartyOptions"
            :key="item.id"
            :label="item.label"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="开票日期" prop="issueDate">
        <el-date-picker
          v-model="queryParams.issueDate"
          type="daterange"
          value-format="YYYY-MM-DD"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="红字" prop="isRed">
        <el-select v-model="queryParams.isRed" clearable placeholder="全部" class="!w-120px">
          <el-option label="蓝字" :value="0" />
          <el-option label="红字" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" clearable placeholder="全部" class="!w-120px">
          <el-option
            v-for="(label, value) in FINANCE_INVOICE_STATUS_LABELS"
            :key="value"
            :label="label"
            :value="Number(value)"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="发票号码" prop="invoiceNo" min-width="160" />
      <el-table-column label="发票代码" prop="invoiceCode" min-width="120">
        <template #default="scope">{{ scope.row.invoiceCode || '-' }}</template>
      </el-table-column>
      <el-table-column label="类型" align="center" width="120">
        <template #default="scope">
          <el-tag :type="scope.row.isRed === 1 ? 'danger' : 'success'" size="small">
            {{ scope.row.isRed === 1 ? '红字' : '蓝字' }}{{ FINANCE_INVOICE_TYPE_LABELS[scope.row.invoiceType] }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="业务类型" align="center" width="110">
        <template #default="scope">
          {{ FINANCE_INVOICE_BIZ_TYPE_LABELS[scope.row.bizType] ?? scope.row.bizType }}
        </template>
      </el-table-column>
      <el-table-column label="业务单据号" prop="bizNo" min-width="170">
        <template #default="scope">{{ scope.row.bizNo || '-' }}</template>
      </el-table-column>
      <el-table-column label="关联订单" prop="orderNo" min-width="160">
        <template #default="scope">{{ scope.row.orderNo || '-' }}</template>
      </el-table-column>
      <el-table-column label="往来方" min-width="150">
        <template #default="scope">{{ scope.row.partyName || scope.row.partyId || '-' }}</template>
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
      <el-table-column label="退款单号" min-width="160">
        <template #default="scope">{{ scope.row.refundNo || '-' }}</template>
      </el-table-column>
      <el-table-column label="状态" align="center" width="90">
        <template #default="scope">
          <el-tag :type="scope.row.status === 1 ? 'info' : 'success'" size="small">
            {{ FINANCE_INVOICE_STATUS_LABELS[scope.row.status] ?? scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="备注" prop="remark" min-width="120">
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
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>

<script setup lang="ts">
import { erpPriceInputFormatter } from '@/utils'
import { CustomerApi, CustomerVO } from '@/api/erp/sale/customer'
import { SupplierApi, SupplierVO } from '@/api/erp/purchase/supplier'
import {
  FinanceInvoiceApi,
  FinanceInvoiceVO,
  FINANCE_INVOICE_BIZ_TYPE_LABELS,
  FINANCE_INVOICE_STATUS_LABELS,
  FINANCE_INVOICE_TYPE,
  FINANCE_INVOICE_TYPE_LABELS,
  formatInvoiceDate
} from '@/api/erp/finance/invoice'

defineOptions({ name: 'ErpFinanceInvoice' })

const message = useMessage()
const loading = ref(false)
const list = ref<FinanceInvoiceVO[]>([])
const total = ref(0)
const customerList = ref<CustomerVO[]>([])
const supplierList = ref<SupplierVO[]>([])
/** 往来方选项：按发票类型联动，销项=客户、进项=供应商；value 传 partyId */
const counterpartyOptions = computed(() => {
  if (queryParams.invoiceType === FINANCE_INVOICE_TYPE.OUTPUT) {
    return customerList.value.map((item) => ({ id: item.id, label: `${item.name}（客户）` }))
  }
  if (queryParams.invoiceType === FINANCE_INVOICE_TYPE.INPUT) {
    return supplierList.value.map((item) => ({ id: item.id, label: `${item.name}（供应商）` }))
  }
  return []
})

/** 切换发票类型时清空往来方，避免客户/供应商 id 串域 */
const handleInvoiceTypeChange = () => {
  queryParams.counterpartyId = undefined
}
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  invoiceType: undefined as number | undefined,
  bizType: undefined as number | undefined,
  invoiceNo: undefined as string | undefined,
  /** 后端契约：party_id 等值匹配 */
  counterpartyId: undefined as number | undefined,
  isRed: undefined as number | undefined,
  status: undefined as number | undefined,
  issueDate: [] as string[]
})

const getList = async () => {
  loading.value = true
  try {
    const data = await FinanceInvoiceApi.getInvoicePage(queryParams)
    list.value = data.list || []
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryParams.invoiceType = undefined
  queryParams.bizType = undefined
  queryParams.invoiceNo = undefined
  queryParams.counterpartyId = undefined
  queryParams.isRed = undefined
  queryParams.status = undefined
  queryParams.issueDate = []
  handleQuery()
}

const handleVoid = async (row: FinanceInvoiceVO) => {
  await message.confirm(`确认作废发票「${row.invoiceNo}」吗？作废后该单据的开票进度将回退。`)
  await FinanceInvoiceApi.voidInvoice(row.id)
  message.success('发票已作废')
  await getList()
}

onMounted(async () => {
  const [customers, suppliers] = await Promise.all([
    CustomerApi.getCustomerSimpleList(),
    SupplierApi.getSupplierSimpleList()
  ])
  customerList.value = customers
  supplierList.value = suppliers
  await getList()
})
</script>
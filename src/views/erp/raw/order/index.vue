<!-- 平台定制 · 第⑥项 C2 原始订单：列表页
  支持按客户/客户单号/单据类型/状态/来源渠道/接收时间筛选；「超期未转」切换走 /erp/raw-order/overdue。
-->
<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="80px">
      <el-form-item label="客户" prop="customerId">
        <el-select
          v-model="queryParams.customerId"
          clearable
          filterable
          placeholder="请选择客户"
          class="!w-200px"
        >
          <el-option
            v-for="item in customerList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="客户单号" prop="customerNo">
        <el-input
          v-model="queryParams.customerNo"
          clearable
          placeholder="请输入客户单号"
          class="!w-200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="单据类型" prop="docType">
        <el-select v-model="queryParams.docType" clearable placeholder="全部" class="!w-150px">
          <el-option
            v-for="(label, value) in RAW_ORDER_DOC_TYPE_LABELS"
            :key="value"
            :label="label"
            :value="Number(value)"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" clearable placeholder="全部" class="!w-140px">
          <el-option
            v-for="(label, value) in RAW_ORDER_STATUS_LABELS"
            :key="value"
            :label="label"
            :value="Number(value)"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="来源渠道" prop="sourceChannel">
        <el-input
          v-model="queryParams.sourceChannel"
          clearable
          placeholder="如 邮件/传真"
          class="!w-150px"
        />
      </el-form-item>
      <el-form-item label="接收时间" prop="receivedTime">
        <el-date-picker
          v-model="queryParams.receivedTime"
          type="datetimerange"
          value-format="YYYY-MM-DD HH:mm:ss"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          class="!w-330px"
        />
      </el-form-item>
      <el-form-item label="超期未转">
        <el-checkbox v-model="overdueMode" @change="handleOverdueChange">仅看超期</el-checkbox>
        <el-input-number
          v-if="overdueMode"
          v-model="overdueDays"
          :min="1"
          :max="365"
          :step="1"
          controls-position="right"
          class="ml-8px !w-110px"
          @change="handleQuery"
        />
        <span v-if="overdueMode" class="ml-5px text-12px text-gray-500">天前</span>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" @click="openCreate" v-hasPermi="['erp:raw-order:create']">
          <Icon icon="ep:plus" class="mr-5px" /> 录入原始单
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="客户单号" min-width="170">
        <template #default="scope">
          <el-link type="primary" @click="goDetail(scope.row.id)">{{ scope.row.customerNo }}</el-link>
        </template>
      </el-table-column>
      <el-table-column label="客户" prop="customerName" min-width="150" />
      <el-table-column label="单据类型" align="center" width="110">
        <template #default="scope">
          {{ RAW_ORDER_DOC_TYPE_LABELS[scope.row.docType] ?? scope.row.docType }}
        </template>
      </el-table-column>
      <el-table-column label="版本" align="center" width="80">
        <template #default="scope">v{{ scope.row.version }}</template>
      </el-table-column>
      <el-table-column label="来源渠道" prop="sourceChannel" width="110">
        <template #default="scope">{{ scope.row.sourceChannel || '-' }}</template>
      </el-table-column>
      <el-table-column label="接收时间" align="center" width="165">
        <template #default="scope">
          {{ scope.row.receivedTime ? formatDate(scope.row.receivedTime) : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="明细行" align="center" width="80">
        <template #default="scope">{{ scope.row.items?.length ?? 0 }}</template>
      </el-table-column>
      <el-table-column label="状态" align="center" width="100">
        <template #default="scope">
          <el-tag :type="statusTagType(scope.row.status)" size="small">
            {{ RAW_ORDER_STATUS_LABELS[scope.row.status] ?? scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="备注" prop="remark" min-width="160">
        <template #default="scope">{{ scope.row.remark || '-' }}</template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="230" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="goDetail(scope.row.id)">详情</el-button>
          <el-button
            link
            type="primary"
            v-hasPermi="['erp:raw-order:update']"
            :disabled="scope.row.status !== 0"
            @click="openRevise(scope.row)"
          >
            修正
          </el-button>
          <el-button
            link
            type="warning"
            v-hasPermi="['erp:raw-order:close']"
            :disabled="scope.row.status === 3 || scope.row.status === 4"
            @click="handleClose(scope.row)"
          >
            关闭
          </el-button>
          <el-button
            link
            type="danger"
            v-hasPermi="['erp:raw-order:void']"
            :disabled="scope.row.status === 4"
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

  <RawOrderFormDialog ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ROUTE_PATH } from '@/router/pathConstants'
import { formatDate } from '@/utils/formatTime'
import { CustomerApi, CustomerVO } from '@/api/erp/sale/customer'
import {
  RawOrderApi,
  RawOrderVO,
  RAW_ORDER_DOC_TYPE_LABELS,
  RAW_ORDER_STATUS,
  RAW_ORDER_STATUS_LABELS
} from '@/api/erp/raw/order'
import RawOrderFormDialog from './components/RawOrderFormDialog.vue'

defineOptions({ name: 'ErpRawOrder' })

const router = useRouter()
const message = useMessage()

const loading = ref(false)
const list = ref<RawOrderVO[]>([])
const total = ref(0)
const customerList = ref<CustomerVO[]>([])
const overdueMode = ref(false)
const overdueDays = ref(7)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  customerId: undefined as number | undefined,
  customerNo: undefined as string | undefined,
  docType: undefined as number | undefined,
  status: undefined as number | undefined,
  sourceChannel: undefined as string | undefined,
  receivedTime: [] as string[]
})

const statusTagType = (status: number) => {
  switch (status) {
    case RAW_ORDER_STATUS.CONVERTED:
      return 'success'
    case RAW_ORDER_STATUS.PARTIAL:
      return 'warning'
    case RAW_ORDER_STATUS.CLOSED:
      return 'info'
    case RAW_ORDER_STATUS.VOIDED:
      return 'danger'
    default:
      return 'primary'
  }
}

const getList = async () => {
  loading.value = true
  try {
    const data = overdueMode.value
      ? await RawOrderApi.getOverdue({
          days: overdueDays.value,
          pageNo: queryParams.pageNo,
          pageSize: queryParams.pageSize
        })
      : await RawOrderApi.getPage(queryParams)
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

const handleOverdueChange = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryParams.customerId = undefined
  queryParams.customerNo = undefined
  queryParams.docType = undefined
  queryParams.status = undefined
  queryParams.sourceChannel = undefined
  queryParams.receivedTime = []
  overdueMode.value = false
  overdueDays.value = 7
  handleQuery()
}

const goDetail = (id: number) => {
  router.push(`${ROUTE_PATH.RAW_ORDER_DETAIL}/${id}`)
}

const formRef = ref()
const openCreate = () => {
  formRef.value.open('create')
}
const openRevise = async (row: RawOrderVO) => {
  const detail = await RawOrderApi.getRawOrder(row.id)
  formRef.value.open('revise', detail)
}

const handleClose = async (row: RawOrderVO) => {
  await message.confirm(`确认关闭原始单「${row.customerNo} v${row.version}」吗？关闭后剩余数量不再转换。`)
  const resp = await RawOrderApi.close(row.id)
  if (resp?.pendingSaleOrders?.length) {
    const names = resp.pendingSaleOrders.map((item) => item.no).join('、')
    message.warning(`已关闭；存在未执行的系统单：${names}`)
  } else {
    message.success('已关闭')
  }
  await getList()
}

const handleVoid = async (row: RawOrderVO) => {
  const { value } = await message.prompt(
    `作废原始单「${row.customerNo} v${row.version}」，请填写作废原因`,
    '作废原因'
  )
  if (!value) {
    return
  }
  await RawOrderApi.voidOrder(row.id, value)
  message.success('已作废')
  await getList()
}

onMounted(async () => {
  customerList.value = await CustomerApi.getCustomerSimpleList()
  await getList()
})
</script>
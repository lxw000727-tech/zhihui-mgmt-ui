<!-- 拓普定制 · C2 原始订单：详情页
  版本快照 / 行级已转未转 / 已生成系统单双向跳转 / 行级转换（拆转）。
-->
<template>
  <div v-loading="loading">
    <ContentWrap>
      <div class="mb-12px flex items-center justify-between">
        <div class="flex items-center gap-10px">
          <el-button link @click="goBack"><Icon icon="ep:arrow-left" /> 返回</el-button>
          <span class="text-16px font-600">
            {{ detail?.customerNo }}
            <span class="text-14px font-400 text-gray-500">v{{ detail?.version }}</span>
          </span>
          <el-tag v-if="detail" :type="statusTagType(detail.status)" size="small">
            {{ RAW_ORDER_STATUS_LABELS[detail.status] ?? detail.status }}
          </el-tag>
        </div>
        <div class="flex items-center gap-8px">
          <el-button
            type="primary"
            v-hasPermi="['erp:raw-order:convert']"
            :disabled="!canConvert"
            @click="convertRef.open(detail!)"
          >
            转换生成销售订单
          </el-button>
          <el-button
            :disabled="detail?.status !== 0"
            v-hasPermi="['erp:raw-order:update']"
            @click="openRevise"
          >
            修正
          </el-button>
          <el-button @click="versionRef.open(detail!)">版本快照</el-button>
          <el-button
            v-hasPermi="['erp:raw-order:close']"
            :disabled="detail?.status === 3 || detail?.status === 4"
            @click="handleClose"
          >
            关闭
          </el-button>
          <el-button
            v-hasPermi="['erp:raw-order:void']"
            type="danger"
            :disabled="detail?.status === 4"
            @click="handleVoid"
          >
            作废
          </el-button>
          <el-button
            v-if="detail?.status === 3"
            v-hasPermi="['erp:raw-order:open']"
            type="warning"
            @click="handleReopen"
          >
            重新打开
          </el-button>
        </div>
      </div>

      <el-descriptions v-if="detail" :column="4" border>
        <el-descriptions-item label="客户">{{ detail.customerName }}</el-descriptions-item>
        <el-descriptions-item label="单据类型">
          {{ RAW_ORDER_DOC_TYPE_LABELS[detail.docType] ?? detail.docType }}
        </el-descriptions-item>
        <el-descriptions-item label="来源渠道">{{ detail.sourceChannel || '-' }}</el-descriptions-item>
        <el-descriptions-item label="接收时间">
          {{ detail.receivedTime ? formatDate(detail.receivedTime) : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="原文件附件">
          <el-link v-if="detail.fileUrl" :href="detail.fileUrl" target="_blank" type="primary">
            查看附件
          </el-link>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="创建人">{{ detail.creator || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">
          {{ detail.createTime ? formatDate(detail.createTime) : '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ detail.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
    </ContentWrap>

    <ContentWrap>
      <div class="mb-10px text-15px font-600">原始明细（行级已转 / 未转）</div>
      <el-table :data="detail?.items || []" :stripe="true" show-overflow-tooltip>
        <el-table-column label="行号" align="center" prop="lineNo" width="70" />
        <el-table-column label="客户料号" prop="customerItemCode" min-width="140" />
        <el-table-column label="内部物料" min-width="170">
          <template #default="scope">
            <span v-if="scope.row.productId">{{ scope.row.productName || scope.row.productId }}</span>
            <el-tag v-else type="danger" size="small">未匹配</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="原始数量" align="center" prop="quantity" width="110" />
        <el-table-column label="已转量" align="center" width="110">
          <template #default="scope">{{ scope.row.convertedQuantity ?? 0 }}</template>
        </el-table-column>
        <el-table-column label="剩余可转" align="center" width="110">
          <template #default="scope">
            <span class="font-600">{{ scope.row.remainingQuantity ?? scope.row.quantity }}</span>
          </template>
        </el-table-column>
        <el-table-column label="客户参考价" align="center" width="110">
          <template #default="scope">{{ scope.row.customerPrice ?? '-' }}</template>
        </el-table-column>
        <el-table-column label="交付日期" align="center" width="110">
          <template #default="scope">{{ formatRawOrderDate(scope.row.deliveryDate) }}</template>
        </el-table-column>
        <el-table-column label="行状态" align="center" width="90">
          <template #default="scope">
            <el-tag size="small" :type="itemStatusTagType(scope.row.status)">
              {{ RAW_ORDER_ITEM_STATUS_LABELS[scope.row.status] ?? scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="已生成系统单" min-width="200">
          <template #default="scope">{{ scope.row.convertedOrderNos || '-' }}</template>
        </el-table-column>
      </el-table>
    </ContentWrap>

    <ContentWrap>
      <div class="mb-10px flex items-center justify-between">
        <div class="text-15px font-600">已生成系统订单</div>
        <el-button :loading="orderLoading" @click="loadGeneratedOrders">
          <Icon icon="ep:refresh" class="mr-5px" /> 刷新
        </el-button>
      </div>
      <el-table v-loading="orderLoading" :data="generatedOrders" :stripe="true" size="small">
        <el-table-column label="销售订单号" min-width="180">
          <template #default="scope">
            <el-link type="primary" @click="goSaleOrder(scope.row.id)">{{ scope.row.no }}</el-link>
          </template>
        </el-table-column>
        <el-table-column label="状态" align="center" width="120">
          <template #default="scope">
            <dict-tag :type="DICT_TYPE.ERP_AUDIT_STATUS" :value="scope.row.status ?? -1" />
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="100">
          <template #default="scope">
            <el-button link type="primary" @click="goSaleOrder(scope.row.id)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!orderLoading && generatedOrders.length === 0" description="尚未生成系统订单" :image-size="60" />
    </ContentWrap>

    <RawOrderConvertDialog ref="convertRef" @success="handleConvertSuccess" />
    <RawOrderVersionDialog ref="versionRef" />
    <RawOrderFormDialog ref="formRef" @success="loadDetail" />
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { ROUTE_PATH } from '@/router/pathConstants'
import { formatDate } from '@/utils/formatTime'
import { DICT_TYPE } from '@/utils/dict'
import { SaleOrderApi } from '@/api/erp/sale/order'
import {
  RawOrderApi,
  RawOrderVO,
  RAW_ORDER_DOC_TYPE_LABELS,
  RAW_ORDER_ITEM_STATUS_LABELS,
  RAW_ORDER_STATUS,
  RAW_ORDER_STATUS_LABELS,
  formatRawOrderDate
} from '@/api/erp/raw/order'
import RawOrderConvertDialog from './components/RawOrderConvertDialog.vue'
import RawOrderVersionDialog from './components/RawOrderVersionDialog.vue'
import RawOrderFormDialog from './components/RawOrderFormDialog.vue'

defineOptions({ name: 'ErpRawOrderDetail' })

const route = useRoute()
const router = useRouter()
const message = useMessage()

const loading = ref(false)
const detail = ref<RawOrderVO>()
const generatedOrders = ref<{ id: number; no: string; status?: number }[]>([])
const orderLoading = ref(false)
const convertRef = ref()
const versionRef = ref()
const formRef = ref()

const currentId = computed(() => Number(route.params.id))

const canConvert = computed(() => {
  if (!detail.value) return false
  if (detail.value.status !== RAW_ORDER_STATUS.PENDING && detail.value.status !== RAW_ORDER_STATUS.PARTIAL) {
    return false
  }
  return (detail.value.items || []).some(
    (item) => Number(item.remainingQuantity ?? item.quantity) > 0 && item.status !== 3 && item.status !== 4
  )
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

const itemStatusTagType = (status: number) => {
  if (status === 2) return 'success'
  if (status === 1) return 'warning'
  if (status === 3 || status === 4) return 'info'
  return 'primary'
}

const loadDetail = async () => {
  if (!currentId.value) return
  loading.value = true
  try {
    detail.value = await RawOrderApi.getRawOrder(currentId.value)
    await loadGeneratedOrders()
  } finally {
    loading.value = false
  }
}

const loadGeneratedOrders = async () => {
  const nos = new Set<string>()
  ;(detail.value?.items || []).forEach((item) => {
    ;(item.convertedOrderNos || '')
      .split(/[,，\s]+/)
      .map((no) => no.trim())
      .filter(Boolean)
      .forEach((no) => nos.add(no))
  })
  if (nos.size === 0) {
    generatedOrders.value = []
    return
  }
  orderLoading.value = true
  try {
    const result = await Promise.all(
      [...nos].map(async (no) => {
        try {
          const page = await SaleOrderApi.getSaleOrderPage({ pageNo: 1, pageSize: 1, no })
          const hit = page?.list?.[0]
          return hit ? { id: hit.id, no: hit.no ?? no, status: hit.status } : undefined
        } catch {
          return undefined
        }
      })
    )
    generatedOrders.value = []
    const rows: { id: number; no: string; status?: number }[] = []
    result.forEach((item) => {
      if (item && item.id) {
        rows.push({ id: Number(item.id), no: String(item.no), status: item.status })
      }
    })
    generatedOrders.value = rows
  } finally {
    orderLoading.value = false
  }
}

const goBack = () => router.push(ROUTE_PATH.RAW_ORDER_LIST)
const goSaleOrder = (id: number) => router.push(`${ROUTE_PATH.SALE_ORDER_LIST}?openId=${id}`)

const handleConvertSuccess = async () => {
  await loadDetail()
}

const openRevise = () => {
  if (detail.value) formRef.value.open('revise', detail.value)
}

const handleClose = async () => {
  if (!detail.value) return
  await message.confirm(`确认关闭「${detail.value.customerNo} v${detail.value.version}」吗？剩余数量将不再转换。`)
  const resp = await RawOrderApi.close(detail.value.id)
  if (resp?.pendingSaleOrders?.length) {
    message.warning(
      `已关闭；存在未执行的系统单：${resp.pendingSaleOrders.map((item) => item.no).join('、')}`
    )
  } else {
    message.success('已关闭')
  }
  await loadDetail()
}

const handleVoid = async () => {
  if (!detail.value) return
  const { value } = await message.prompt(
    `作废「${detail.value.customerNo} v${detail.value.version}」，请填写作废原因`,
    '作废原因'
  )
  if (!value) return
  await RawOrderApi.voidOrder(detail.value.id, value)
  message.success('已作废')
  await loadDetail()
}

const handleReopen = async () => {
  if (!detail.value) return
  await message.confirm('确认重新打开该原始订单吗？（会写入审计留痕）')
  await RawOrderApi.reopen(detail.value.id)
  message.success('已重新打开')
  await loadDetail()
}

onMounted(loadDetail)

watch(currentId, (id) => {
  if (id) {
    loadDetail()
  }
})
</script>
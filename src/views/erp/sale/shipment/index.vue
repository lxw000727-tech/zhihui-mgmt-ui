<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :model="queryParams"
      :inline="true"
      class="shipment-query-form -mb-15px"
      label-width="92px"
      @submit.prevent="handleQuery"
    >
      <el-form-item
        v-for="field in textFilters"
        :key="field.key"
        :label="field.label"
        :prop="field.key"
      >
        <el-input
          v-model.trim="queryParams[field.key]"
          :placeholder="`请输入${field.label}`"
          clearable
          class="!w-200px"
        />
      </el-form-item>
      <el-form-item label="配送方式" prop="deliveryMethod">
        <el-select
          v-model="queryParams.deliveryMethod"
          placeholder="请选择配送方式"
          clearable
          class="!w-200px"
        >
          <el-option
            v-for="option in getIntDictOptions(SHIPMENT_DICT_TYPE.DELIVERY_METHOD)"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="发运状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择发运状态"
          clearable
          class="!w-200px"
        >
          <el-option
            v-for="option in getIntDictOptions(SHIPMENT_DICT_TYPE.STATUS)"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="创建时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button native-type="submit"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button type="primary" plain @click="openForm" v-hasPermi="[SHIPMENT_PERMISSION.CREATE]">
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" row-key="id" stripe show-overflow-tooltip>
      <el-table-column label="发运单号" prop="no" min-width="155" />
      <el-table-column label="出库单号" prop="outNo" min-width="155" />
      <el-table-column label="销售订单号" prop="orderNo" min-width="150" />
      <el-table-column label="客户" prop="customerName" min-width="110" />
      <el-table-column label="配送方式" min-width="130">
        <template #default="{ row }">
          <dict-tag :type="SHIPMENT_DICT_TYPE.DELIVERY_METHOD" :value="row.deliveryMethod" />
        </template>
      </el-table-column>
      <el-table-column label="发运状态" min-width="120">
        <template #default="{ row }">
          <dict-tag :type="SHIPMENT_DICT_TYPE.STATUS" :value="row.status" />
        </template>
      </el-table-column>
      <el-table-column label="当前节点" min-width="120">
        <template #default="{ row }">
          <dict-tag
            v-if="row.currentNode != null"
            :type="SHIPMENT_DICT_TYPE.NODE_STATUS"
            :value="row.currentNode"
          />
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column
        label="运单号"
        width="160"
        header-class-name="waybill-head"
        class-name="waybill-cell"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <span class="waybill-text" :title="row.waybillNo || ''">{{ row.waybillNo || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="发运数量"
        prop="totalCount"
        align="right"
        min-width="100"
        :formatter="erpCountTableColumnFormatter"
      />
      <el-table-column label="签收结果" min-width="100">
        <template #default="{ row }">
          <dict-tag :type="SHIPMENT_DICT_TYPE.SIGN_STATUS" :value="row.signResult" />
        </template>
      </el-table-column>
      <el-table-column label="创建时间" prop="createTime" :formatter="dateFormatter" width="175" />
      <el-table-column label="操作" align="center" fixed="right" width="360">
        <template #default="{ row }">
          <el-button link type="primary" @click="openDetail(row.id)">详情</el-button>
          <ShipmentActionButtons :row="row" @action="onAction" />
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

  <!-- 新建发运单 -->
  <ShipmentForm ref="formRef" @success="onCreateSuccess" />
  <!-- 签收登记 -->
  <ShipmentSignForm ref="signFormRef" @success="refreshAfterAction" />
  <!-- 登记运输节点 -->
  <ShipmentNodeForm ref="nodeFormRef" @success="refreshAfterAction" />

  <!-- 详情 -->
  <Dialog
    v-model="detailVisible"
    title="销售发运单详情"
    width="min(800px, 94vw)"
    :loading="detailLoading"
    scroll
    max-height="65vh"
  >
    <template v-if="detail">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="发运单号">{{ detail.no }}</el-descriptions-item>
        <el-descriptions-item label="发运状态">
          <dict-tag :type="SHIPMENT_DICT_TYPE.STATUS" :value="detail.status" />
        </el-descriptions-item>
        <el-descriptions-item label="当前节点">
          <dict-tag
            v-if="detail.currentNode != null"
            :type="SHIPMENT_DICT_TYPE.NODE_STATUS"
            :value="detail.currentNode"
          />
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="出库单号">{{ detail.outNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="销售订单号">{{ detail.orderNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="客户">{{ detail.customerName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="配送方式"
          ><dict-tag :type="SHIPMENT_DICT_TYPE.DELIVERY_METHOD" :value="detail.deliveryMethod"
        /></el-descriptions-item>
        <el-descriptions-item v-if="detail.carrierName" label="承运商">{{
          detail.carrierName
        }}</el-descriptions-item>
        <el-descriptions-item
          v-if="detail.deliveryMethod === DeliveryMethod.LOGISTICS"
          label="运单号"
          >{{ detail.waybillNo || '-' }}</el-descriptions-item
        >
        <el-descriptions-item v-if="detail.vehiclePlate" label="车牌">{{
          detail.vehiclePlate
        }}</el-descriptions-item>
        <el-descriptions-item v-if="detail.driverName" label="司机"
          >{{ detail.driverName }} {{ detail.driverPhone }}</el-descriptions-item
        >
        <el-descriptions-item v-if="detail.pickupPerson" label="提货人"
          >{{ detail.pickupPerson }} {{ detail.pickupPhone }}</el-descriptions-item
        >
        <el-descriptions-item v-if="detail.destWarehouseName" label="中转仓">{{
          detail.destWarehouseName
        }}</el-descriptions-item>
        <el-descriptions-item v-if="detail.consigneeName" label="收货人"
          >{{ detail.consigneeName }} {{ detail.consigneeTelephone }}</el-descriptions-item
        >
        <el-descriptions-item v-if="detail.consigneeAddress" label="收货地址">{{
          detail.consigneeAddress
        }}</el-descriptions-item>
        <el-descriptions-item label="发运数量">{{
          erpCountInputFormatter(detail.totalCount ?? undefined)
        }}</el-descriptions-item>
        <el-descriptions-item label="发运时间">{{
          formatNullableDate(detail.shipTime)
        }}</el-descriptions-item>
        <el-descriptions-item label="签收结果">
          <dict-tag :type="SHIPMENT_DICT_TYPE.SIGN_STATUS" :value="detail.signResult" />
        </el-descriptions-item>
        <el-descriptions-item label="签收时间">{{
          formatNullableDate(detail.signTime)
        }}</el-descriptions-item>
        <el-descriptions-item v-if="detail.signPerson" label="签收人">{{
          detail.signPerson
        }}</el-descriptions-item>
        <el-descriptions-item v-if="detail.returnNo" label="退货单号">{{
          detail.returnNo
        }}</el-descriptions-item>
        <el-descriptions-item v-if="detail.remark" label="备注">{{
          detail.remark
        }}</el-descriptions-item>
      </el-descriptions>

      <el-divider content-position="left">发运明细</el-divider>
      <el-table :data="detail.items" row-key="id" stripe show-overflow-tooltip>
        <el-table-column label="产品" min-width="160">
          <template #default="{ row }">{{ getProductName(row.productId) }}</template>
        </el-table-column>
        <el-table-column label="出库明细编号" prop="outItemId" min-width="120" />
        <el-table-column
          label="发运数量"
          prop="count"
          align="right"
          :formatter="erpCountTableColumnFormatter"
        />
        <el-table-column
          label="签收数量"
          prop="signedCount"
          align="right"
          :formatter="erpCountTableColumnFormatter"
        />
        <el-table-column
          label="拒收/少货"
          prop="rejectedCount"
          align="right"
          :formatter="erpCountTableColumnFormatter"
        />
        <el-table-column label="备注" prop="remark" min-width="100" />
      </el-table>

      <el-divider content-position="left">运输时间线</el-divider>
      <el-timeline v-if="timeline?.length">
        <el-timeline-item
          v-for="node in timeline"
          :key="node.id"
          :timestamp="formatNullableDate(node.occurTime)"
        >
          <dict-tag :type="SHIPMENT_DICT_TYPE.NODE_STATUS" :value="node.nodeStatus" />
          <div v-if="node.location" class="mt-5px">{{ node.location }}</div>
          <div v-if="node.remark" class="mt-5px">{{ node.remark }}</div>
        </el-timeline-item>
      </el-timeline>
      <el-empty
        v-else
        :description="timeline ? '暂无运输节点' : '运输时间线加载失败'"
        :image-size="60"
      />
    </template>
    <el-empty v-else :description="detailError" :image-size="80" />
    <template #footer>
      <ShipmentActionButtons :row="detail" @action="onAction" />
      <el-button
        v-if="detail"
        v-hasPermi="['erp:sale-shipment:query']"
        @click="handleShipmentPrint"
      >
        打 印
      </el-button>
      <el-button @click="detailVisible = false">关 闭</el-button>
    </template>
  </Dialog>
  <ErpDocumentPrintDialog ref="shipmentPrintRef" />
</template>

<script setup lang="ts">
import { ElMessageBox } from 'element-plus'
import {
  SaleShipmentApi,
  type SaleShipmentDetailVO,
  type SaleShipmentPageReqVO,
  type SaleShipmentVO,
  type ShipmentId,
  type ShipmentNodeVO
} from '@/api/erp/sale/shipment'
import { ProductApi, ProductVO } from '@/api/erp/product/product'
import type { FormInstance } from 'element-plus'
import { getIntDictOptions } from '@/utils/dict'
import { dateFormatter, formatNullableDate } from '@/utils/formatTime'
import { erpCountInputFormatter, erpCountTableColumnFormatter } from '@/utils'
import ShipmentForm from './ShipmentForm.vue'
import ShipmentSignForm from './ShipmentSignForm.vue'
import ShipmentNodeForm from './ShipmentNodeForm.vue'
import ShipmentActionButtons from './ShipmentActionButtons.vue'
import ErpDocumentPrintDialog from '@/views/erp/components/print/ErpDocumentPrintDialog.vue'
import {
  DeliveryMethod,
  SHIPMENT_DICT_TYPE,
  SHIPMENT_PERMISSION,
  ShipmentNodeStatus
} from './constants'
import { getEligibleNodeStatuses } from './helpers'

/** ERP 销售发运单列表 */
defineOptions({ name: 'ErpSaleShipment' })

const message = useMessage() // 消息弹窗

const textFilters = [
  { key: 'no', label: '发运单号' },
  { key: 'outNo', label: '出库单号' },
  { key: 'orderNo', label: '销售订单号' },
  { key: 'waybillNo', label: '运单号' }
] as const

const loading = ref(true)
const list = ref<SaleShipmentVO[]>([])
const total = ref(0)
const queryParams = reactive<SaleShipmentPageReqVO & { pageNo: number; pageSize: number }>({
  pageNo: 1,
  pageSize: 10,
  createTime: undefined
})
const queryFormRef = ref<FormInstance>()
let listRequestId = 0

const getList = async () => {
  const requestId = ++listRequestId
  loading.value = true
  try {
    const data = await SaleShipmentApi.getSaleShipmentPage({ ...queryParams })
    if (requestId === listRequestId) {
      list.value = data.list
      total.value = Number(data.total)
    }
  } finally {
    if (requestId === listRequestId) loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  return getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  return handleQuery()
}

/** 新建发运单 */
const formRef = ref<InstanceType<typeof ShipmentForm>>() // 表单 Ref
const openForm = () => {
  formRef.value?.open()
}
const onCreateSuccess = async (id: ShipmentId) => {
  await getList()
  await openDetail(id)
}

/** 行操作：装车 / 发运 / 签收 / 节点 / 取消 / 补录 */
const signFormRef = ref<InstanceType<typeof ShipmentSignForm>>() // 签收表单 Ref
const nodeFormRef = ref<InstanceType<typeof ShipmentNodeForm>>() // 节点表单 Ref
const onAction = async (action: string, row: SaleShipmentVO) => {
  try {
    switch (action) {
      case 'load': {
        const tip =
          row.deliveryMethod === DeliveryMethod.PICKUP
            ? '。客户自提单装车后即视为全部签收并完成'
            : ''
        await message.confirm(`确定对发运单「${row.no}」装车吗？${tip}`)
        await SaleShipmentApi.updateLoad(row.id)
        message.success('装车成功')
        break
      }
      case 'ship': {
        await message.confirm(`确定发运单「${row.no}」已发运吗？`)
        await SaleShipmentApi.updateShip(row.id)
        message.success('发运成功')
        break
      }
      case 'cancel': {
        await message.confirm(
          `确定取消发运单「${row.no}」吗？仅待装车/已装车可取消，取消后占用的可发数量自动释放`
        )
        await SaleShipmentApi.cancelSaleShipment(row.id)
        message.success('取消成功')
        break
      }
      case 'sign': {
        signFormRef.value?.open(row)
        return
      }
      case 'arrive':
      case 'node': {
        // 详情已加载时用完整时间线判断可登记节点，列表行用头字段 currentNode
        const source =
          detail.value && String(detail.value.id) === String(row.id) ? detail.value : row
        nodeFormRef.value?.open({
          id: row.id,
          no: row.no,
          customerName: row.customerName,
          currentNode: source.currentNode,
          timeline: String(detail.value?.id) === String(row.id) ? timeline.value : null,
          eligibleNodeStatuses: getEligibleNodeStatuses(source),
          defaultNodeStatus: action === 'arrive' ? ShipmentNodeStatus.ARRIVED : undefined
        })
        return
      }
      case 'waybill': {
        const { value } = await ElMessageBox.prompt(
          `请输入发运单「${row.no}」的运单号`,
          '补录运单号',
          {
            inputValue: row.waybillNo ?? '',
            inputPattern: /\S+/,
            inputErrorMessage: '运单号不能为空'
          }
        )
        await SaleShipmentApi.updateWaybill(row.id, value.trim())
        message.success('补录成功')
        break
      }
      case 'returnNo': {
        const { value } = await ElMessageBox.prompt(
          `请输入发运单「${row.no}」对应的拒收退货单号`,
          '回填退货单号',
          {
            inputValue: row.returnNo ?? '',
            inputPattern: /\S+/,
            inputErrorMessage: '退货单号不能为空'
          }
        )
        await SaleShipmentApi.updateReturnNo(row.id, value.trim())
        message.success('回填成功')
        break
      }
    }
    await refreshAfterAction(row.id)
  } catch {
    // 用户取消确认、或接口失败（失败原因由请求拦截器统一弹出提示）
  }
}

/**
 * 操作成功后刷新列表与详情：两者并行、互不依赖
 * 详情重拉不等待列表刷新；刷新失败时保留旧详情并提示，不会静默停留在旧状态
 */
const refreshAfterAction = async (id?: ShipmentId) => {
  const tasks: Promise<unknown>[] = [
    // 列表失败：接口拦截器已弹错误提示，这里只保证不阻塞详情刷新
    getList().catch(() => {})
  ]
  if (id != null && detailVisible.value && String(detail.value?.id) === String(id)) {
    tasks.push(openDetail(id))
  }
  await Promise.all(tasks)
}

/** 详情 */
const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref<SaleShipmentDetailVO | null>(null)
const detailError = ref('')
const timeline = ref<ShipmentNodeVO[]>()
const productList = ref<ProductVO[]>([]) // 产品列表（明细只有 productId，用于显示名称）
const getProductName = (productId?: ShipmentId | null) => {
  if (productId == null) {
    return '-'
  }
  return (
    productList.value.find((item) => String(item.id) === String(productId))?.name ??
    String(productId)
  )
}

const shipmentPrintRef = ref()
/** 打印发运单详情（字段取当前详情） */
const handleShipmentPrint = () => {
  if (!detail.value) {
    return
  }
  const getLabel = (type: string, value?: number | null) =>
    getIntDictOptions(type).find((item) => item.value === value)?.label || '-'
  shipmentPrintRef.value?.open({
    title: '销售发运单',
    meta: [
      { label: '发运单号', value: detail.value.no },
      { label: '发运状态', value: getLabel(SHIPMENT_DICT_TYPE.STATUS, detail.value.status) },
      { label: '出库单号', value: detail.value.outNo },
      { label: '销售订单号', value: detail.value.orderNo },
      { label: '客户', value: detail.value.customerName },
      {
        label: '配送方式',
        value: getLabel(SHIPMENT_DICT_TYPE.DELIVERY_METHOD, detail.value.deliveryMethod)
      },
      { label: '运单号', value: detail.value.waybillNo },
      { label: '发运时间', value: formatNullableDate(detail.value.shipTime) }
    ],
    items: (detail.value.items || []).map((item) => ({
      name: getProductName(item.productId),
      count: item.count
    })),
    totalCount: detail.value.totalCount,
    showAmount: false,
    remark: detail.value.remark,
    creator: (detail.value as any).creatorName || (detail.value as any).creator
  })
}

let detailRequestId = 0 // 请求序号：快速切换不同发运单详情时，丢弃先发后至的旧响应

const openDetail = async (id: ShipmentId) => {
  const requestId = ++detailRequestId
  // 动作后刷新（同一单已打开）：保留旧详情占位，失败时提示而不清空；首次打开：清空后加载
  const isRefresh =
    detailVisible.value && detail.value != null && String(detail.value.id) === String(id)
  if (!isRefresh) {
    detail.value = null
    detailError.value = ''
    timeline.value = undefined
  }
  detailLoading.value = true
  detailVisible.value = true
  try {
    const [detailResult, timelineResult, productResult] = await Promise.allSettled([
      SaleShipmentApi.getSaleShipment(id),
      SaleShipmentApi.getShipmentTimeline(id),
      ProductApi.getProductSimpleList()
    ])
    // 已切换到其他发运单：旧响应作废
    if (requestId !== detailRequestId) {
      return
    }
    if (detailResult.status === 'fulfilled') {
      detail.value = detailResult.value
      detailError.value = ''
    } else if (detail.value == null || String(detail.value.id) !== String(id)) {
      detail.value = null
      detailError.value = '发运单详情加载失败'
    }
    if (timelineResult.status === 'fulfilled') {
      timeline.value = timelineResult.value
    } else if (timeline.value == null) {
      timeline.value = undefined
    }
    if (productResult.status === 'fulfilled') {
      productList.value = productResult.value
    }
    // 刷新失败：旧详情仍在显示（状态/节点可能已变），必须明确提示
    if (isRefresh && (detailResult.status === 'rejected' || timelineResult.status === 'rejected')) {
      message.error('操作已成功，但详情刷新失败，当前显示的是操作前的数据，请重新打开详情')
    }
  } finally {
    if (requestId === detailRequestId) {
      detailLoading.value = false
    }
  }
}

onMounted(getList)
</script>

<style lang="scss" scoped>
/* 运单号列：表头与内容都不换行，超长省略；悬停由 el-table show-overflow-tooltip + title 展示全量 */
:deep(.waybill-head .cell),
:deep(.waybill-cell .cell) {
  white-space: nowrap;
}

.waybill-text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 查询区：label 不换行，并用 min-width:0 + 内容自适应避免窄屏横向溢出 */
.shipment-query-form {
  :deep(.el-form-item) {
    min-width: 0;
    margin-right: 12px;
  }

  :deep(.el-form-item__label) {
    flex: 0 0 92px;
    padding-right: 12px;
    white-space: nowrap;
  }

  :deep(.el-form-item__content) {
    min-width: 0;
    max-width: 100%;
  }

  @media (max-width: 480px) {
    :deep(.el-form-item) {
      display: flex;
      width: 100%;
      margin-right: 0;
    }

    :deep(.el-form-item__content) {
      flex: 1 1 auto;
      min-width: 0;
    }

    :deep(.el-input),
    :deep(.el-select) {
      width: 100% !important;
      max-width: 100%;
    }
  }
}
</style>

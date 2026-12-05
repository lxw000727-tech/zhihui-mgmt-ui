<template>
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :model="queryParams"
      :inline="true"
      class="-mb-15px"
      label-width="88px"
      @submit.prevent="handleQuery"
    >
      <el-form-item label="发运单号" prop="shipmentNo">
        <el-input
          v-model.trim="queryParams.shipmentNo"
          placeholder="请输入发运单号"
          clearable
          class="!w-200px"
        />
      </el-form-item>
      <el-form-item label="节点" prop="nodeType">
        <el-select v-model="queryParams.nodeType" placeholder="全部节点" clearable class="!w-160px">
          <el-option
            v-for="option in SHIPMENT_NOTIFY_NODE_OPTIONS"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="readStatus">
        <el-select v-model="queryParams.readStatus" placeholder="全部" clearable class="!w-140px">
          <el-option label="未读" :value="false" />
          <el-option label="已读" :value="true" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" />搜索
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" />重置
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <div class="mb-12px flex items-center justify-between">
      <div class="text-14px">
        未读
        <span class="mx-4px font-bold text-[var(--el-color-danger)]">{{ unreadCount }}</span>
        条
      </div>
      <el-button
        v-hasPermi="['erp:shipment-notify:update']"
        :disabled="unreadCount === 0"
        @click="handleReadAll"
      >
        <Icon icon="ep:finished" class="mr-5px" />全部已读
      </el-button>
    </div>

    <el-table
      v-loading="loading"
      :data="list"
      :row-class-name="rowClassName"
      row-key="id"
      stripe
    >
      <el-table-column label="状态" width="80" align="center">
        <template #default="{ row }">
          <el-badge v-if="!row.readStatus" is-dot type="danger">
            <span class="text-13px text-[var(--el-color-danger)]">未读</span>
          </el-badge>
          <span v-else class="text-13px text-[var(--el-text-color-secondary)]">已读</span>
        </template>
      </el-table-column>
      <el-table-column label="节点" prop="nodeType" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="nodeTagType(row.nodeType)" size="small">
            {{ nodeLabel(row.nodeType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="标题" prop="title" min-width="140" />
      <el-table-column label="内容" prop="content" min-width="320" show-overflow-tooltip />
      <el-table-column label="发运单号" prop="shipmentNo" width="170" />
      <el-table-column label="订单号" prop="orderNo" width="180" />
      <el-table-column label="发生时间" prop="nodeTime" width="170" :formatter="dateFormatter" />
      <el-table-column label="操作" width="110" fixed="right" align="center">
        <template #default="{ row }">
          <el-button
            v-if="!row.readStatus"
            v-hasPermi="['erp:shipment-notify:update']"
            type="primary"
            link
            @click="handleRead(row)"
          >
            标记已读
          </el-button>
          <span v-else class="text-[var(--el-text-color-placeholder)]">—</span>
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
import { dateFormatter } from '@/utils/formatTime'
import {
  getMyShipmentNotifyPage,
  getShipmentNotifyUnreadCount,
  markAllShipmentNotifyRead,
  markShipmentNotifyRead,
  SHIPMENT_NOTIFY_NODE_OPTIONS,
  type ShipmentNotifyPageReqVO,
  type ShipmentNotifyRespVO
} from '@/api/erp/sale/shipment-notify'

defineOptions({ name: 'ErpShipmentNotify' })

const message = useMessage()
const loading = ref(false)
const list = ref<ShipmentNotifyRespVO[]>([])
const total = ref(0)
const unreadCount = ref(0)

const queryParams = reactive<ShipmentNotifyPageReqVO>({
  pageNo: 1,
  pageSize: 20,
  readStatus: undefined,
  nodeType: undefined,
  shipmentNo: ''
})

const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await getMyShipmentNotifyPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const getUnread = async () => {
  unreadCount.value = await getShipmentNotifyUnreadCount()
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value?.resetFields()
  queryParams.shipmentNo = ''
  queryParams.nodeType = undefined
  queryParams.readStatus = undefined
  handleQuery()
}

const handleRead = async (row: ShipmentNotifyRespVO) => {
  await markShipmentNotifyRead(row.id)
  message.success('已标记为已读')
  await Promise.all([getList(), getUnread()])
}

const handleReadAll = async () => {
  const count = await markAllShipmentNotifyRead()
  message.success(count > 0 ? `已标记 ${count} 条为已读` : '没有未读通知')
  await Promise.all([getList(), getUnread()])
}

const nodeLabel = (nodeType: string) =>
  SHIPMENT_NOTIFY_NODE_OPTIONS.find((item) => item.value === nodeType)?.label ?? nodeType

const nodeTagType = (nodeType: string) =>
  SHIPMENT_NOTIFY_NODE_OPTIONS.find((item) => item.value === nodeType)?.tag ?? 'info'

// 未读行加浅色底，扫一眼就能分辨
const rowClassName = ({ row }: { row: ShipmentNotifyRespVO }) =>
  row.readStatus ? '' : 'shipment-notify-unread-row'

onMounted(() => {
  getList()
  getUnread()
})
</script>

<style scoped>
:deep(.shipment-notify-unread-row) {
  background-color: var(--el-color-danger-light-9);
}
</style>
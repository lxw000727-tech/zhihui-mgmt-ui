<!-- ERP 库存对账差异（只读） -->
<template>
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="80px"
    >
      <el-form-item label="巡检批次" prop="batchNo">
        <el-input
          v-model="queryParams.batchNo"
          placeholder="请输入批次号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-220px"
        />
      </el-form-item>
      <el-form-item label="核对类型" prop="checkType">
        <el-select
          v-model="queryParams.checkType"
          placeholder="请选择核对类型"
          clearable
          class="!w-180px"
        >
          <el-option
            v-for="item in checkTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="产品" prop="productId">
        <el-select
          v-model="queryParams.productId"
          placeholder="请选择产品"
          clearable
          filterable
          class="!w-240px"
        >
          <el-option
            v-for="item in productList"
            :key="item.id"
            :label="item.name + (item.barCode ? ' · ' + item.barCode : '')"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="仓库" prop="warehouseId">
        <el-select
          v-model="queryParams.warehouseId"
          placeholder="请选择仓库"
          clearable
          filterable
          class="!w-200px"
        >
          <el-option
            v-for="item in warehouseList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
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
    <el-alert
      title="待处理差异可确认/忽略；已处置记录只读。处置只修改差异记录，不修改库存台账。"
      type="info"
      :closable="false"
      show-icon
      class="mb-15px"
    />
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column
        label="批次号"
        align="center"
        prop="batchNo"
        width="120"
        show-overflow-tooltip
      />
      <el-table-column label="核对类型" align="center" prop="checkType" width="90">
        <template #default="{ row }">
          <el-tag :type="row.checkType === 'STOCK_COUNT' ? 'warning' : 'danger'" effect="light">
            {{ checkTypeLabel(row.checkType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="产品"
        align="center"
        prop="productId"
        width="120"
        show-overflow-tooltip
      >
        <template #default="{ row }">{{ productName(row.productId) }}</template>
      </el-table-column>
      <el-table-column label="仓库" align="center" prop="warehouseId" width="90">
        <template #default="{ row }">{{ warehouseName(row.warehouseId) }}</template>
      </el-table-column>
      <el-table-column label="台账值" align="center" prop="ledgerValue" width="75" />
      <el-table-column label="计算值" align="center" prop="calculatedValue" width="75" />
      <el-table-column label="差额" align="center" prop="diffValue" width="70">
        <template #default="{ row }">
          <span class="text-red-600 font-bold">{{ row.diffValue }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" width="80">
        <template #default="{ row }">
          <el-tag :type="statusTagType(row.status)" effect="light">
            {{ statusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="处置信息" width="140" show-overflow-tooltip>
        <template #default="{ row }">
          <div v-if="row.status === 0" class="text-gray-400">待处理</div>
          <template v-else>
            <div>{{ handlerName(row.handlerId) }}</div>
            <div class="text-11px text-gray-500">
              {{ row.handleTime ? formatDate(row.handleTime, 'YYYY-MM-DD HH:mm') : '-' }}
            </div>
            <div v-if="row.handleRemark" class="text-11px text-gray-500">
              {{ row.handleRemark }}
            </div>
          </template>
        </template>
      </el-table-column>
      <el-table-column label="巡检时间" align="center" prop="checkTime" width="120">
        <template #default="{ row }">{{ formatDate(row.checkTime, 'YYYY-MM-DD HH:mm') }}</template>
      </el-table-column>
      <el-table-column v-if="canDispose" label="操作" align="center" width="110" fixed="right">
        <template #default="{ row }">
          <template v-if="row.status === 0">
            <el-button link type="primary" @click="openDisposition(row, 1)">确认</el-button>
            <el-button link type="warning" @click="openDisposition(row, 2)">忽略</el-button>
          </template>
          <span v-else class="text-gray-400">已处置</span>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog
      v-model="dispositionVisible"
      title="处置对账差异"
      width="520px"
      :close-on-click-modal="!dispositionLoading"
      append-to-body
    >
      <el-descriptions :column="1" border>
        <el-descriptions-item label="批次号">{{ dispositionRow?.batchNo }}</el-descriptions-item>
        <el-descriptions-item label="差异">
          {{ productName(dispositionRow?.productId || 0) }} /
          {{ warehouseName(dispositionRow?.warehouseId || 0) }}
        </el-descriptions-item>
        <el-descriptions-item label="台账 / 计算 / 差额">
          {{ dispositionRow?.ledgerValue }} / {{ dispositionRow?.calculatedValue }} /
          <span class="text-red-600 font-bold">{{ dispositionRow?.diffValue }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="目标状态">
          <el-tag :type="dispositionStatus === 1 ? 'success' : 'info'">
            {{ dispositionStatus === 1 ? '已确认' : '已忽略' }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
      <el-input
        v-model="dispositionRemark"
        type="textarea"
        :rows="3"
        maxlength="200"
        show-word-limit
        placeholder="处置备注（可选）"
        class="mt-15px"
      />
      <template #footer>
        <el-button
          type="primary"
          :loading="dispositionLoading"
          :disabled="dispositionLoading"
          @click="handleDisposition"
        >
          确认处置
        </el-button>
        <el-button :disabled="dispositionLoading" @click="dispositionVisible = false">
          取 消
        </el-button>
      </template>
    </el-dialog>
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>

<script setup lang="ts">
import { formatDate } from '@/utils/formatTime'
import { ProductApi, ProductVO } from '@/api/erp/product/product'
import { WarehouseApi, WarehouseVO } from '@/api/erp/stock/warehouse'
import { disposeStockRecon, getStockReconPage, StockReconDiffVO } from '@/api/erp/stock/recon'
import { checkPermi } from '@/utils/permission'
import * as UserApi from '@/api/system/user'

defineOptions({ name: 'ErpStockRecon' })

const message = useMessage()

const loading = ref(true)
const list = ref<StockReconDiffVO[]>([])
const total = ref(0)
const queryFormRef = ref()
const productList = ref<ProductVO[]>([])
const warehouseList = ref<WarehouseVO[]>([])
const checkTypeOptions = [
  { value: 'STOCK_COUNT', label: '数量对账' },
  { value: 'RESERVED_COUNT', label: '预占对账' }
]
const canDispose = checkPermi(['erp:stock-recon:dispose'])
const userList = ref<UserApi.UserVO[]>([])
const dispositionVisible = ref(false)
const dispositionLoading = ref(false)
const dispositionRow = ref<StockReconDiffVO>()
const dispositionStatus = ref<1 | 2>(1)
const dispositionRemark = ref('')
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  batchNo: undefined,
  checkType: undefined,
  productId: undefined,
  warehouseId: undefined
})

const checkTypeLabel = (value: string) =>
  checkTypeOptions.find((item) => item.value === value)?.label || value
const productName = (id: number) =>
  productList.value.find((item) => item.id === id)?.name || String(id)
const warehouseName = (id: number) =>
  warehouseList.value.find((item) => item.id === id)?.name || String(id)
const statusLabel = (status?: number) =>
  (({ 0: '待处理', 1: '已确认', 2: '已忽略' }) as Record<number, string>)[status || 0] || '待处理'
const statusTagType = (status?: number): 'warning' | 'success' | 'info' =>
  status === 1 ? 'success' : status === 2 ? 'info' : 'warning'
const handlerName = (id?: number) =>
  userList.value.find((item) => item.id === id)?.nickname || (id ? `用户#${id}` : '-')

const getList = async () => {
  loading.value = true
  try {
    const data = await getStockReconPage(queryParams)
    list.value = data.list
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
  queryFormRef.value.resetFields()
  handleQuery()
}

const openDisposition = (row: StockReconDiffVO, status: 1 | 2) => {
  dispositionRow.value = row
  dispositionStatus.value = status
  dispositionRemark.value = ''
  dispositionVisible.value = true
}

const handleDisposition = async () => {
  if (!dispositionRow.value) return
  dispositionLoading.value = true
  try {
    await disposeStockRecon({
      id: dispositionRow.value.id,
      status: dispositionStatus.value,
      remark: dispositionRemark.value || undefined
    })
    message.success(dispositionStatus.value === 1 ? '已确认' : '已忽略')
    dispositionVisible.value = false
    await getList()
  } catch (error: any) {
    if (error?.code === 1030606001) {
      message.warning('该差异已被处置')
      dispositionVisible.value = false
      await getList()
    } else {
      message.error(error?.message || '处置失败')
    }
  } finally {
    dispositionLoading.value = false
  }
}

onMounted(async () => {
  await getList()
  productList.value = await ProductApi.getProductSimpleList()
  warehouseList.value = await WarehouseApi.getWarehouseSimpleList()
  userList.value = await UserApi.getSimpleUserList()
})
</script>

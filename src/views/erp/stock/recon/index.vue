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
      title="巡检只读：差异记录由库存对账巡检写入，本期不提供确认/忽略处置；请在库存模块人工核对后调整台账。"
      type="info"
      :closable="false"
      show-icon
      class="mb-15px"
    />
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="批次号" align="center" prop="batchNo" width="170" />
      <el-table-column label="核对类型" align="center" prop="checkType" width="100">
        <template #default="{ row }">
          <el-tag :type="row.checkType === 'STOCK_COUNT' ? 'warning' : 'danger'" effect="light">
            {{ checkTypeLabel(row.checkType) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="产品" align="center" prop="productId" width="160">
        <template #default="{ row }">{{ productName(row.productId) }}</template>
      </el-table-column>
      <el-table-column label="仓库" align="center" prop="warehouseId" width="110">
        <template #default="{ row }">{{ warehouseName(row.warehouseId) }}</template>
      </el-table-column>
      <el-table-column label="台账值" align="center" prop="ledgerValue" width="90" />
      <el-table-column label="计算值" align="center" prop="calculatedValue" width="90" />
      <el-table-column label="差额" align="center" prop="diffValue" width="80">
        <template #default="{ row }">
          <span class="text-red-600 font-bold">{{ row.diffValue }}</span>
        </template>
      </el-table-column>
      <el-table-column label="巡检时间" align="center" prop="checkTime" width="160">
        <template #default="{ row }">{{ formatDate(row.checkTime, 'YYYY-MM-DD HH:mm:ss') }}</template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" width="120" />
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
import { formatDate } from '@/utils/formatTime'
import { ProductApi, ProductVO } from '@/api/erp/product/product'
import { WarehouseApi, WarehouseVO } from '@/api/erp/stock/warehouse'
import { getStockReconPage, StockReconDiffVO } from '@/api/erp/stock/recon'

defineOptions({ name: 'ErpStockRecon' })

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

onMounted(async () => {
  await getList()
  productList.value = await ProductApi.getProductSimpleList()
  warehouseList.value = await WarehouseApi.getWarehouseSimpleList()
})
</script>

<!-- ERP 产品库存列表 -->
<template>
  <doc-alert title="【库存】产品库存、库存明细" url="https://doc.iocoder.cn/erp/stock/" />

  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="产品" prop="productId">
        <el-select
          v-model="queryParams.productId"
          clearable
          filterable
          placeholder="请选择产品"
          class="!w-240px"
        >
          <el-option
            v-for="item in productList"
            :key="item.id"
            :label="
              item.standard
                ? item.name + ' · ' + item.standard
                : item.barCode
                  ? item.name + ' · ' + item.barCode
                  : item.name
            "
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="仓库" prop="warehouseId">
        <el-select
          v-model="queryParams.warehouseId"
          clearable
          filterable
          placeholder="请选择仓库"
          class="!w-240px"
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
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['erp:stock:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
        <el-button v-hasPermi="['erp:stock:query']" plain @click="goStockRecon">
          <Icon icon="ep:warning" class="mr-5px" /> 对账差异
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="产品名称" align="center" prop="productName" />
      <el-table-column label="产品单位" align="center" prop="unitName" />
      <el-table-column label="产品分类" align="center" prop="categoryName" />
      <el-table-column
        label="库存量"
        align="center"
        prop="count"
        :formatter="erpCountTableColumnFormatter"
      />
      <el-table-column
        label="预占量"
        align="center"
        prop="reservedCount"
        :formatter="erpCountTableColumnFormatter"
      />
      <el-table-column
        label="可用量"
        align="center"
        prop="availableCount"
        :formatter="erpCountTableColumnFormatter"
      />
      <!-- 拓普定制：采购在途（点击查看订单号/供应商/未到数量明细） -->
      <el-table-column align="center" width="120">
        <template #header>
          <span>采购在途</span>
          <el-tooltip content="已审核采购订单未到数量合计，不含在可用量中" placement="top">
            <Icon icon="ep:question-filled" class="ml-2px" />
          </el-tooltip>
        </template>
        <template #default="{ row }">
          <el-button link type="primary" @click="openTransitDetail(row)">
            {{ row.transitCount ?? 0 }}
          </el-button>
        </template>
      </el-table-column>
      <el-table-column label="仓库" align="center" prop="warehouseName" />
      <el-table-column label="操作" align="center" width="90">
        <template #default="{ row }">
          <el-button link type="primary" v-hasPermi="['erp:stock:query']" @click="openLabel(row)">
            标签
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 拓普定制：采购在途明细抽屉 -->
  <el-drawer v-model="transitDetailOpen" :title="transitDetailTitle" size="60%">
    <el-table v-loading="transitDetailLoading" :data="transitDetailList" :stripe="true">
      <el-table-column label="采购订单号" align="center" prop="orderNo" />
      <el-table-column label="供应商" align="center" prop="supplierName" />
      <el-table-column
        label="未到数量"
        align="center"
        prop="notInCount"
        :formatter="erpCountTableColumnFormatter"
      />
    </el-table>
  </el-drawer>
  <ErpStockLabelDialog ref="labelRef" />
</template>

<script setup lang="ts">
import download from '@/utils/download'
import { StockApi, StockVO } from '@/api/erp/stock/stock'
import { ProductApi, ProductVO } from '@/api/erp/product/product'
import { WarehouseApi, WarehouseVO } from '@/api/erp/stock/warehouse'
import { erpCountTableColumnFormatter } from '@/utils'
import ErpStockLabelDialog from '@/views/erp/components/print/ErpStockLabelDialog.vue'

/** ERP 产品库存列表 */
defineOptions({ name: 'ErpStock' })

const router = useRouter()

const message = useMessage() // 消息弹窗
const loading = ref(true) // 列表的加载中
const list = ref<StockVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  productId: undefined,
  warehouseId: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中
const productList = ref<ProductVO[]>([]) // 产品列表
const warehouseList = ref<WarehouseVO[]>([]) // 仓库列表

/** 拓普定制：采购在途明细抽屉 */
const transitDetailOpen = ref(false)
const transitDetailLoading = ref(false)
const transitDetailTitle = ref('')
const transitDetailList = ref<
  {
    orderNo: string
    supplierName: string
    notInCount: number
  }[]
>([])

const openTransitDetail = async (row: StockVO) => {
  transitDetailOpen.value = true
  transitDetailLoading.value = true
  transitDetailTitle.value = `采购在途明细 - ${row.productName ?? ''}`
  try {
    transitDetailList.value = await StockApi.getPurchaseTransitDetail(row.productId)
  } finally {
    transitDetailLoading.value = false
  }
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await StockApi.getStockPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await StockApi.exportStock(queryParams)
    download.excel(data, '产品库存.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(async () => {
  await getList()
  // 加载产品、仓库列表
  productList.value = await ProductApi.getProductSimpleList()
  warehouseList.value = await WarehouseApi.getWarehouseSimpleList()
})

/** 跳转库存对账差异（只读） */
const goStockRecon = () => {
  router.push({ name: 'ErpStockRecon' })
}

const labelRef = ref()
/** 库存行 → 100×60mm 标签 */
const openLabel = async (row: any) => {
  const product = await ProductApi.getProduct(row.productId)
  labelRef.value?.open({
    name: row.productName || product?.name || row.productId,
    spec: product?.standard || row.categoryName,
    warehouse: row.warehouseName,
    quantity: row.count,
    unit: row.unitName,
    code: product?.barCode || String(row.productId)
  })
}
</script>

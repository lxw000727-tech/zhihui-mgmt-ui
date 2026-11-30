<!-- 可建发运单的销售出库单列表（仅展示已审核） -->
<template>
  <Dialog
    title="选择销售出库单（仅展示已审核）"
    v-model="dialogVisible"
    :appendToBody="true"
    :scroll="true"
    width="1080"
  >
    <ContentWrap>
      <el-form
        class="-mb-15px"
        :model="queryParams"
        ref="queryFormRef"
        :inline="true"
        label-width="68px"
        @submit.prevent="handleQuery"
      >
        <el-form-item label="出库单号" prop="no">
          <el-input
            v-model.trim="queryParams.no"
            placeholder="请输入出库单号"
            clearable
            class="!w-200px"
          />
        </el-form-item>
        <el-form-item label="关联订单" prop="orderNo">
          <el-input
            v-model.trim="queryParams.orderNo"
            placeholder="请输入关联订单"
            clearable
            class="!w-200px"
          />
        </el-form-item>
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
        <el-form-item>
          <el-button native-type="submit"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
          <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        </el-form-item>
      </el-form>
    </ContentWrap>

    <ContentWrap>
      <el-table
        v-loading="loading"
        :data="list"
        :show-overflow-tooltip="true"
        :stripe="true"
        :empty-text="emptyText"
      >
        <el-table-column align="center" width="55">
          <template #default="{ row }">
            <el-radio :value="row.id" v-model="currentRowValue" @change="handleCurrentChange(row)">
              &nbsp;
            </el-radio>
          </template>
        </el-table-column>
        <el-table-column label="出库单号" align="center" prop="no" min-width="160" />
        <el-table-column label="关联订单" align="center" prop="orderNo" min-width="150" />
        <el-table-column label="客户" align="center" prop="customerName" min-width="110" />
        <el-table-column label="产品信息" align="center" prop="productNames" min-width="200" />
        <el-table-column
          label="出库时间"
          align="center"
          prop="outTime"
          :formatter="dateFormatter"
          width="175"
        />
        <el-table-column
          label="总数量"
          align="center"
          prop="totalCount"
          :formatter="erpCountTableColumnFormatter"
          width="110"
        />
        <el-table-column label="审核状态" align="center" width="90" prop="status">
          <template #default="{ row }">
            <dict-tag :type="DICT_TYPE.ERP_AUDIT_STATUS" :value="row.status" />
          </template>
        </el-table-column>
      </el-table>
      <Pagination
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNo"
        :total="total"
        @pagination="getList"
      />
    </ContentWrap>
    <template #footer>
      <el-button :disabled="!currentRow" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { SaleOutApi } from '@/api/erp/sale/out'
import { CustomerApi, CustomerVO } from '@/api/erp/sale/customer'
import { DICT_TYPE } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { erpCountTableColumnFormatter } from '@/utils'
import { SALE_OUT_STATUS_APPROVED } from './constants'
import { hasAvailableItems } from './helpers'
import type { SaleOutDetailVO } from './types'

/** 可建发运单的销售出库单选择器 */
defineOptions({ name: 'ErpSaleShipmentOutEnableList' })

const list = ref<SaleOutDetailVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总条数
const loading = ref(false) // 列表的加载中
const dialogVisible = ref(false) // 弹窗的是否展示
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  no: undefined as string | undefined,
  orderNo: undefined as string | undefined,
  customerId: undefined as number | undefined,
  status: SALE_OUT_STATUS_APPROVED
})
const queryFormRef = ref() // 搜索的表单
const customerList = ref<CustomerVO[]>([]) // 客户列表

/** 选中行 */
const currentRowValue = ref<number>() // 选中行的 value
const currentRow = ref<SaleOutDetailVO>() // 选中行
const handleCurrentChange = (row: SaleOutDetailVO) => {
  currentRow.value = row
}

/** 打开弹窗 */
const open = async () => {
  dialogVisible.value = true
  await nextTick() // 等待，避免 queryFormRef 为空
  await resetQuery()
  customerList.value = await CustomerApi.getCustomerSimpleList()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交选择 */
const emits = defineEmits<{
  (e: 'success', value: SaleOutDetailVO): void
}>()
const submitForm = () => {
  if (!currentRow.value) {
    return
  }
  emits('success', currentRow.value)
  dialogVisible.value = false
}

/** 加载列表 */
let listRequestId = 0 // 请求序号：快速翻页/搜索时，丢弃先发后至的旧响应
const getList = async () => {
  const requestId = ++listRequestId
  loading.value = true
  try {
    const data = await SaleOutApi.getSaleOutPage(queryParams)
    // 分页接口实际返回明细行（后端 ErpSaleOutRespVO.items），此处按详情类型读取
    const rows = data.list as SaleOutDetailVO[]
    // 逐单算可发数量，过滤已发完的出库单；单张计算失败时保留该行（提交时后端仍会校验）
    const keepFlags = await Promise.all(
      rows.map(async (row) => {
        try {
          return await hasAvailableItems(row)
        } catch {
          return true
        }
      })
    )
    if (requestId !== listRequestId) {
      return
    }
    list.value = rows.filter((_, index) => keepFlags[index])
    total.value = Number(data.total)
  } finally {
    if (requestId === listRequestId) {
      loading.value = false
    }
  }
}

/** 空提示：后端本页无数据为「暂无数据」；有数据但全部已发完为「暂无可发的出库单」 */
const emptyText = computed(() => (total.value === 0 ? '暂无数据' : '暂无可发的出库单'))

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value?.resetFields()
  queryParams.status = SALE_OUT_STATUS_APPROVED
  return handleQuery()
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  currentRowValue.value = undefined
  currentRow.value = undefined
  return getList()
}
</script>

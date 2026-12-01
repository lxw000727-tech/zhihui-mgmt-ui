<!-- 拓普定制 · B4：选择「已审核」退货单（单选，供退款建单使用）
  与 return/components/SaleReturnRefundEnableList（收款场景、按客户多选）不同：此处为单选，
  查询固定 status=20（已审核）+ refundEnable=true（可退款）。
-->
<template>
  <Dialog
    title="选择销售退货（仅展示已审核且可退款）"
    v-model="dialogVisible"
    :appendToBody="true"
    :scroll="true"
    width="1000"
  >
    <ContentWrap>
      <!-- 搜索工作栏 -->
      <el-form
        class="-mb-15px"
        :model="queryParams"
        ref="queryFormRef"
        :inline="true"
        label-width="68px"
      >
        <el-form-item label="退货单号" prop="no">
          <el-input
            v-model="queryParams.no"
            placeholder="请输入退货单号"
            clearable
            @keyup.enter="handleQuery"
            class="!w-160px"
          />
        </el-form-item>
        <el-form-item label="关联订单" prop="orderNo">
          <el-input
            v-model="queryParams.orderNo"
            placeholder="请输入关联订单"
            clearable
            @keyup.enter="handleQuery"
            class="!w-160px"
          />
        </el-form-item>
        <el-form-item>
          <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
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
        highlight-current-row
        @current-change="handleCurrentChange"
      >
        <el-table-column width="50" label="选择">
          <template #default="scope">
            <el-radio :model-value="selected?.id" :label="scope.row.id"><span></span></el-radio>
          </template>
        </el-table-column>
        <el-table-column min-width="180" label="退货单号" align="center" prop="no" />
        <el-table-column label="关联订单" align="center" prop="orderNo" min-width="160" />
        <el-table-column label="客户" align="center" prop="customerName" />
        <el-table-column label="售后类型" align="center" prop="afterSaleType" width="100">
          <template #default="scope">{{ AfterSaleTypeLabels[scope.row.afterSaleType] ?? '-' }}</template>
        </el-table-column>
        <el-table-column
          label="退货时间"
          align="center"
          prop="returnTime"
          :formatter="dateFormatter2"
          width="120px"
        />
        <!-- F1 口径：三数一律读列表 VO（capAmount/refundedPrice/remainingAmount），
             不用表头 totalPrice 推算，也不逐行调预览接口 -->
        <el-table-column label="应退金额" align="center">
          <template #default="scope">
            <span v-if="isAmountUnavailable(scope.row.capAmount)">暂不可用</span>
            <span v-else>{{ erpPriceInputFormatter(scope.row.capAmount) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="已退金额" align="center">
          <template #default="scope">
            <span v-if="isAmountUnavailable(scope.row.refundedPrice)">暂不可用</span>
            <span v-else>{{ erpPriceInputFormatter(scope.row.refundedPrice) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="未退金额" align="center">
          <template #default="scope">
            <span v-if="isAmountUnavailable(scope.row.remainingAmount)">暂不可用</span>
            <el-tag v-else :type="scope.row.remainingAmount > 0 ? 'danger' : 'success'">
              {{ erpPriceInputFormatter(scope.row.remainingAmount) }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页 -->
      <Pagination
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNo"
        :total="total"
        @pagination="getList"
      />
    </ContentWrap>
    <template #footer>
      <el-button :disabled="!selected" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { dateFormatter2 } from '@/utils/formatTime'
import { erpPriceInputFormatter } from '@/utils'
import { SaleReturnApi, SaleReturnVO } from '@/api/erp/sale/return'

defineOptions({ name: 'SaleReturnRefundPicker' })

/** 三数字段缺失/为空时显示「暂不可用」，不允许兜底成 0（F1 口径） */
const isAmountUnavailable = (value?: number | null) =>
  value === null || value === undefined || (value as unknown) === ''

const AfterSaleTypeLabels: Record<number, string> = { 1: '退货退款', 2: '仅退款' }

const list = ref<SaleReturnVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const loading = ref(false) // 列表的加载中
const dialogVisible = ref(false) // 弹窗的是否展示
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  no: undefined,
  orderNo: undefined,
  status: 20, // 仅已审核
  refundEnable: true // 仅可退款
})
const queryFormRef = ref() // 搜索的表单
const selected = ref<SaleReturnVO | null>(null) // 当前选中（单选）

/** 单选：行点击即选中 */
const handleCurrentChange = (row: SaleReturnVO | null) => {
  selected.value = row
}

/** 打开弹窗（currentId：表单中已选的退货单 id，用于回显） */
const open = async (currentId?: number) => {
  dialogVisible.value = true
  selected.value = null
  await nextTick() // 等待，避免 queryFormRef 为空
  await resetQuery()
  if (currentId) {
    // 回显已选：直接取详情作为选中项
    try {
      selected.value = await SaleReturnApi.getSaleReturn(currentId)
    } catch {}
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交选择 */
const emits = defineEmits<{
  (e: 'success', value: SaleReturnVO): void
}>()
const submitForm = () => {
  if (!selected.value) return
  emits('success', selected.value)
  dialogVisible.value = false
}

/** 加载列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await SaleReturnApi.getSaleReturnPage(queryParams)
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

/** 重置按钮操作（status / refundEnable 为固定条件，不随重置清除） */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  queryParams.status = 20
  queryParams.refundEnable = true
  handleQuery()
}
</script>

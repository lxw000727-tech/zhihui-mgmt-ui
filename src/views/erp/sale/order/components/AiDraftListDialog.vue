<!-- 我的草稿：服务端分页（普通用户仅本人，super_admin 全部） -->
<template>
  <Dialog v-model="dialogVisible" title="我的草稿" width="980px" append-to-body>
    <el-form :inline="true" class="-mb-15px mb-10px">
      <el-form-item label="状态">
        <el-select v-model="queryParams.status" clearable placeholder="全部状态" class="!w-140px">
          <el-option label="草稿" :value="0" />
          <el-option label="已提交" :value="1" />
          <el-option label="提交中" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="创建时间">
        <el-date-picker
          v-model="queryParams.createTime"
          type="daterange"
          value-format="YYYY-MM-DD"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 查询</el-button>
        <el-button @click="handleReset"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="list" :stripe="true" max-height="430">
      <el-table-column label="起草时间" width="165" align="center">
        <template #default="{ row }">{{ formatDate(row.createTime, 'YYYY-MM-DD HH:mm') }}</template>
      </el-table-column>
      <el-table-column
        label="原始输入摘要"
        min-width="240"
        show-overflow-tooltip
        prop="sourceSummary"
      />
      <el-table-column label="客户" width="160" show-overflow-tooltip prop="customerName" />
      <el-table-column label="金额 / 行数" width="140" align="right">
        <template #default="{ row }"
          >¥{{ formatAmount(row.totalAmount) }} / {{ row.itemCount || 0 }} 行</template
        >
      </el-table-column>
      <el-table-column label="状态" width="90" align="center">
        <template #default="{ row }">
          <el-tag :type="statusTagType(row.status)" effect="light">{{
            statusLabel(row.status)
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="正式单号" width="180" align="center">
        <template #default="{ row }">{{ row.submittedOrderNo || '-' }}</template>
      </el-table-column>
      <el-table-column label="操作" width="100" align="center" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.status === 0" link type="primary" @click="handleOpen(row)">
            继续编辑
          </el-button>
          <el-button v-else-if="row.status === 1" link type="primary" @click="handleOpen(row)">
            查看订单
          </el-button>
          <span v-else class="text-gray-400">提交中</span>
        </template>
      </el-table-column>
    </el-table>
    <el-empty v-if="!loading && list.length === 0" description="暂无草稿" :image-size="70" />
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="load"
    />
    <template #footer>
      <el-button @click="dialogVisible = false">关 闭</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { formatDate } from '@/utils/formatTime'
import {
  AiSaleOrderDraftPageVO,
  getAiSaleOrderDraftPage,
  getAiSaleOrderDraft,
  AiSaleOrderDraftVO
} from '@/api/ai/saleOrderDraft'

defineOptions({ name: 'AiDraftListDialog' })

const emit = defineEmits<{ open: [draft: AiSaleOrderDraftVO] }>()
const dialogVisible = ref(false)
const loading = ref(false)
const list = ref<AiSaleOrderDraftPageVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  status: undefined as number | undefined,
  createTime: undefined as string[] | undefined
})

const statusLabel = (status: number) =>
  (({ 0: '草稿', 1: '已提交', 2: '提交中' }) as Record<number, string>)[status] || '未知'
const statusTagType = (status: number): 'warning' | 'success' | 'info' =>
  status === 1 ? 'success' : status === 2 ? 'info' : 'warning'
const formatAmount = (amount?: number) =>
  Number(amount || 0).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })

const load = async () => {
  loading.value = true
  try {
    const data = await getAiSaleOrderDraftPage({
      pageNo: queryParams.pageNo,
      pageSize: queryParams.pageSize,
      status: queryParams.status,
      createTime: queryParams.createTime?.length
        ? [`${queryParams.createTime[0]} 00:00:00`, `${queryParams.createTime[1]} 23:59:59`]
        : undefined
    })
    list.value = data.list || []
    total.value = data.total || 0
  } catch {
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const open = () => {
  dialogVisible.value = true
  queryParams.pageNo = 1
  load()
}
defineExpose({ open })

const handleQuery = () => {
  queryParams.pageNo = 1
  load()
}
const handleReset = () => {
  queryParams.status = undefined
  queryParams.createTime = undefined
  handleQuery()
}

const handleOpen = async (row: AiSaleOrderDraftPageVO) => {
  // 列表字段不含完整 items，按 id 取详情后进入既有预填/详情流程
  const draft = await getAiSaleOrderDraft(row.id)
  dialogVisible.value = false
  emit('open', draft)
}
</script>

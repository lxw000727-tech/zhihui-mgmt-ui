<!-- 平台定制 · C2 原始订单：版本快照与差异
  数据：GET /erp/raw-order/version-list、/erp/raw-order/version-diff（类型/原值/新值/来源）。
-->
<template>
  <Dialog v-model="dialogVisible" title="版本快照与变更" width="820px">
    <el-table v-loading="loading" :data="versions" :stripe="true" size="small">
      <el-table-column label="版本" align="center" width="80">
        <template #default="scope">
          v{{ scope.row.version }}
          <el-tag v-if="scope.row.id === current?.id" type="success" size="small" class="ml-5px">当前</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" width="90">
        <template #default="scope">
          {{ RAW_ORDER_STATUS_LABELS[scope.row.status] ?? scope.row.status }}
        </template>
      </el-table-column>
      <el-table-column label="接收时间" align="center" width="165">
        <template #default="scope">
          {{ scope.row.receivedTime ? formatDate(scope.row.receivedTime) : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="创建人" align="center" prop="creator" width="100" />
      <el-table-column label="操作" align="center" width="120">
        <template #default="scope">
          <el-button
            link
            type="primary"
            :disabled="scope.row.id === current?.id"
            @click="showDiff(scope.row)"
          >
            与本单差异
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <div v-if="diff" class="mt-16px">
      <div class="mb-8px text-15px font-600">
        变更明细：v{{ diff.oldVersion }} → v{{ diff.newVersion }}
      </div>
      <el-table :data="diff.changes" :stripe="true" size="small" max-height="320">
        <el-table-column label="类型" align="center" width="100">
          <template #default="scope">
            <el-tag :type="changeTagType(scope.row.type)" size="small">{{ scope.row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="行号" align="center" width="70">
          <template #default="scope">{{ scope.row.lineNo ?? '-' }}</template>
        </el-table-column>
        <el-table-column label="客户料号" prop="customerItemCode" min-width="120">
          <template #default="scope">{{ scope.row.customerItemCode || '-' }}</template>
        </el-table-column>
        <el-table-column label="字段" prop="field" width="120">
          <template #default="scope">{{ scope.row.field || '-' }}</template>
        </el-table-column>
        <el-table-column label="原值" min-width="120">
          <template #default="scope">{{ scope.row.oldValue ?? '-' }}</template>
        </el-table-column>
        <el-table-column label="新值" min-width="120">
          <template #default="scope">{{ scope.row.newValue ?? '-' }}</template>
        </el-table-column>
      </el-table>
      <el-empty v-if="diff.changes.length === 0" description="两个版本无差异" :image-size="50" />
    </div>
    <template #footer>
      <el-button @click="dialogVisible = false">关 闭</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { formatDate } from '@/utils/formatTime'
import {
  RawOrderApi,
  RawOrderVO,
  RawOrderVersionDiffVO,
  RAW_ORDER_STATUS_LABELS
} from '@/api/erp/raw/order'

defineOptions({ name: 'RawOrderVersionDialog' })

const dialogVisible = ref(false)
const loading = ref(false)
const current = ref<RawOrderVO>()
const versions = ref<RawOrderVO[]>([])
const diff = ref<RawOrderVersionDiffVO>()

const changeTagType = (type: string) => {
  if (type === 'ITEM_ADD') return 'success'
  if (type === 'ITEM_REMOVE') return 'danger'
  return 'warning'
}

const open = async (rawOrder: RawOrderVO) => {
  current.value = rawOrder
  versions.value = []
  diff.value = undefined
  dialogVisible.value = true
  loading.value = true
  try {
    versions.value = await RawOrderApi.getVersionList({
      customerId: rawOrder.customerId,
      customerNo: rawOrder.customerNo,
      docType: rawOrder.docType
    })
  } finally {
    loading.value = false
  }
}
defineExpose({ open })

const showDiff = async (oldVersion: RawOrderVO) => {
  if (!current.value) return
  diff.value = await RawOrderApi.getVersionDiff(oldVersion.id, current.value.id)
}
</script>
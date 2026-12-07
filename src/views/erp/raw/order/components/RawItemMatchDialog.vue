<!-- 平台定制 · C2 原始订单：客户料号 → 内部物料对照选择
  数据：/erp/raw-order/match-suggestions（归一化建议，须人工确认）+ /erp/customer-item-map/page（已登记对照）。
-->
<template>
  <Dialog v-model="dialogVisible" title="选择内部物料" width="680px">
    <el-alert
      type="info"
      :closable="false"
      show-icon
      title="匹配建议仅辅助，请人工核对后选择；转换时未匹配行会被后端拦截。"
      class="mb-12px"
    />
    <el-form :inline="true" class="mb-8px">
      <el-form-item label="客户料号">
        <el-input v-model="customerItemCode" disabled class="!w-220px" />
      </el-form-item>
      <el-form-item>
        <el-button :loading="loading" @click="loadData">重新匹配</el-button>
      </el-form-item>
    </el-form>
    <el-table
      v-loading="loading"
      :data="options"
      :stripe="true"
      highlight-current-row
      @current-change="handleCurrentChange"
    >
      <el-table-column width="50" align="center">
        <template #default="scope">
          <el-radio v-model="selectedId" :label="scope.row.productId" />
        </template>
      </el-table-column>
      <el-table-column label="内部物料" prop="productName" min-width="180" />
      <el-table-column label="条码" prop="productBarCode" min-width="140" />
      <el-table-column label="来源" align="center" width="130">
        <template #default="scope">
          <el-tag :type="scope.row.matchType === '映射' ? 'success' : 'warning'" size="small">
            {{ scope.row.matchType }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>
    <el-empty v-if="!loading && options.length === 0" description="暂无匹配建议，请在明细行手工选择内部物料" :image-size="60" />
    <template #footer>
      <el-button type="primary" :disabled="!selectedId" @click="confirm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { CustomerItemMapApi, RawOrderApi } from '@/api/erp/raw/order'

defineOptions({ name: 'RawItemMatchDialog' })

const emit = defineEmits(['select'])
const message = useMessage()

const dialogVisible = ref(false)
const loading = ref(false)
const options = ref<{ productId: number; productName: string; productBarCode: string; matchType: string }[]>([])
const selectedId = ref<number>()
const customerId = ref<number>()
const customerItemCode = ref('')

const loadData = async () => {
  if (!customerId.value || !customerItemCode.value) {
    return
  }
  loading.value = true
  try {
    const [suggestions, mappings] = await Promise.all([
      RawOrderApi.getMatchSuggestions(customerId.value, customerItemCode.value),
      CustomerItemMapApi.getPage({
        customerId: customerId.value,
        customerItemCode: customerItemCode.value,
        pageNo: 1,
        pageSize: 50
      })
    ])
    const merged: typeof options.value = []
    const push = (item: any, type: string) => {
      if (!item?.productId) return
      const existing = merged.find((row) => row.productId === item.productId)
      if (existing) {
        if (type === '映射') existing.matchType = '映射'
        return
      }
      merged.push({
        productId: item.productId,
        productName: item.productName || '',
        productBarCode: item.productBarCode || '',
        matchType: type
      })
    }
    ;(suggestions || []).forEach((item: any) => push(item, '归一化建议'))
    ;(mappings?.list || []).forEach((item: any) => push(item, '映射'))
    options.value = merged
    selectedId.value = merged.length === 1 ? merged[0].productId : undefined
  } finally {
    loading.value = false
  }
}

const handleCurrentChange = (row: any) => {
  if (row?.productId) {
    selectedId.value = row.productId
  }
}

const open = async (payload: { customerId?: number; customerItemCode: string }) => {
  customerId.value = payload.customerId
  customerItemCode.value = payload.customerItemCode || ''
  selectedId.value = undefined
  options.value = []
  dialogVisible.value = true
  if (!customerId.value) {
    message.warning('请先在表头选择客户')
    return
  }
  await loadData()
}
defineExpose({ open })

const confirm = () => {
  const hit = options.value.find((item) => item.productId === selectedId.value)
  if (!hit) {
    return
  }
  emit('select', hit)
  dialogVisible.value = false
}
</script>
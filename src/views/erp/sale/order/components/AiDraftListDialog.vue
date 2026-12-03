<!-- 我的草稿：后端仅提供按 id 查询，列表为本机起草索引 + 服务端逐个校验 -->
<template>
  <Dialog v-model="dialogVisible" title="我的草稿" width="860px" append-to-body>
    <el-alert
      title="后端当前仅提供草稿按编号查询，未提供列表接口；下表为本机起草记录，打开时仍由服务端校验归属。可输入本人草稿编号打开任意草稿。"
      type="warning"
      :closable="false"
      show-icon
      class="mb-15px"
    />
    <div class="mb-12px flex items-center gap-8px">
      <el-input
        v-model="manualId"
        placeholder="输入草稿编号"
        clearable
        class="!w-220px"
        @keyup.enter="handleOpenById"
      />
      <el-button :loading="opening" @click="handleOpenById">按编号打开</el-button>
      <el-button class="ml-auto" @click="load">刷新</el-button>
    </div>
    <el-table v-loading="loading" :data="rows" :stripe="true" max-height="420">
      <el-table-column label="起草时间" width="170" align="center">
        <template #default="{ row }">{{ formatDate(row.createdAt) }}</template>
      </el-table-column>
      <el-table-column label="原始输入" min-width="220" show-overflow-tooltip>
        <template #default="{ row }">{{ row.sourceText }}</template>
      </el-table-column>
      <el-table-column label="客户" width="150" show-overflow-tooltip>
        <template #default="{ row }">{{ row.customerName || '-' }}</template>
      </el-table-column>
      <el-table-column label="明细" width="140" align="center">
        <template #default="{ row }">{{ row.itemCount }} 行 / ¥{{ row.totalAmount }}</template>
      </el-table-column>
      <el-table-column label="状态" width="90" align="center">
        <template #default>
          <el-tag type="warning" effect="light">草稿</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="100" align="center">
        <template #default="{ row }">
          <el-button link type="primary" @click="handleOpen(row.draft)">继续编辑</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-empty
      v-if="!loading && rows.length === 0"
      description="本机暂无可继续编辑的草稿"
      :image-size="70"
    />
    <template #footer>
      <el-button @click="dialogVisible = false">关 闭</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { formatDate } from '@/utils/formatTime'
import {
  getAiSaleOrderDraft,
  AiSaleOrderDraftVO,
  AiSaleOrderDraftContentItem
} from '@/api/ai/saleOrderDraft'
import { readDraftCache, rememberDraft } from '../draftCache'

defineOptions({ name: 'AiDraftListDialog' })

const emit = defineEmits<{ open: [draft: AiSaleOrderDraftVO] }>()
const message = useMessage()
const dialogVisible = ref(false)
const loading = ref(false)
const opening = ref(false)
const manualId = ref('')
const rows = ref<
  Array<{
    draft: AiSaleOrderDraftVO
    createdAt: string
    sourceText: string
    customerName?: string
    itemCount: number
    totalAmount: string
  }>
>([])

const sumAmount = (items: AiSaleOrderDraftContentItem[] = []) =>
  items.reduce((sum, item) => sum + Number(item.count || 0) * Number(item.price || 0), 0).toFixed(2)

const load = async () => {
  loading.value = true
  try {
    const cached = readDraftCache()
    const results = await Promise.allSettled(
      cached.map((item) => getAiSaleOrderDraft(item.id, true))
    )
    const nextRows: typeof rows.value = []
    results.forEach((result, index) => {
      if (result.status !== 'fulfilled') return
      const draft = result.value
      if (!draft || draft.status !== 0) return
      nextRows.push({
        draft,
        createdAt: cached[index].createdAt,
        sourceText: draft.sourceText,
        customerName: draft.content?.customerName,
        itemCount: draft.content?.items?.length || 0,
        totalAmount: sumAmount(draft.content?.items)
      })
    })
    rows.value = nextRows
  } finally {
    loading.value = false
  }
}

const open = () => {
  dialogVisible.value = true
  load()
}
defineExpose({ open })

const emitOpen = (draft: AiSaleOrderDraftVO) => {
  rememberDraft(draft.id)
  dialogVisible.value = false
  emit('open', draft)
}

const handleOpen = (draft: AiSaleOrderDraftVO) => emitOpen(draft)

const handleOpenById = async () => {
  const id = Number(manualId.value)
  if (!id) {
    message.warning('请输入草稿编号')
    return
  }
  opening.value = true
  try {
    const draft = await getAiSaleOrderDraft(id)
    emitOpen(draft)
  } catch {
    // 越权/不存在由全局请求层提示
  } finally {
    opening.value = false
  }
}
</script>

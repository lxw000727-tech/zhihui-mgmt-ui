<!-- AI 起草销售订单：一句话生成草稿 -->
<template>
  <Dialog v-model="dialogVisible" title="AI 起草销售订单" width="560px" append-to-body>
    <el-alert
      title="用一句话描述客户、产品、数量和单价；生成后仍需人工核对并提交。"
      type="info"
      :closable="false"
      show-icon
      class="mb-15px"
    />
    <el-input
      v-model="content"
      type="textarea"
      :rows="6"
      maxlength="500"
      show-word-limit
      placeholder="例如：给比亚迪汽车工业有限公司下10个涤纶短纤 1.5D×38mm，单价100元，备注AI测试"
    />
    <template #footer>
      <el-button type="primary" :loading="loading" @click="handleCreate">生成草稿</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { createAiSaleOrderDraft, AiSaleOrderDraftVO } from '@/api/ai/saleOrderDraft'
import { rememberDraft } from '../draftCache'

defineOptions({ name: 'AiDraftCreateDialog' })

const emit = defineEmits<{ success: [draft: AiSaleOrderDraftVO] }>()
const message = useMessage()
const dialogVisible = ref(false)
const loading = ref(false)
const content = ref('')

const open = () => {
  content.value = ''
  dialogVisible.value = true
}
defineExpose({ open })

const handleCreate = async () => {
  if (!content.value.trim()) {
    message.warning('请先描述要起草的销售订单')
    return
  }
  loading.value = true
  try {
    const draft = await createAiSaleOrderDraft(content.value.trim())
    rememberDraft(draft.id)
    dialogVisible.value = false
    emit('success', draft)
  } catch {
    // 全局请求层已按后端原文提示，保持弹窗供用户修改
  } finally {
    loading.value = false
  }
}
</script>

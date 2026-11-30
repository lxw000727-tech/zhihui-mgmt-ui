<template>
  <div class="mt-10px rounded-10px border border-[var(--el-border-color)] bg-[var(--el-bg-color)] overflow-hidden w-full max-w-520px">
    <!-- 头部 -->
    <div class="px-14px py-10px bg-[var(--el-fill-color-light)] border-b border-[var(--el-border-color-lighter)]">
      <div class="flex items-center gap-6px text-[0.95rem] font-600 text-[var(--el-text-color-primary)]">
        <el-icon><DocumentAdd /></el-icon>
        <span>{{ card.title || '信息确认' }}</span>
      </div>
      <div v-if="card.description" class="mt-4px text-[0.8rem] text-[var(--el-text-color-secondary)]">
        {{ card.description }}
      </div>
    </div>

    <!-- 表单主体 -->
    <div class="px-14px py-12px">
      <div
        v-for="f in card.fields"
        :key="f.key"
        class="flex items-center mb-12px"
      >
        <div class="w-80px shrink-0 text-right pr-10px text-[0.85rem] text-[var(--el-text-color-regular)]">
          <span v-if="f.required" class="text-[var(--el-color-danger)] mr-2px">*</span>{{ f.label }}
        </div>
        <div class="flex-1">
          <!-- 下拉 -->
          <el-select
            v-if="f.type === 'select'"
            v-model="form[f.key]"
            :disabled="readonly"
            :placeholder="f.placeholder || '请选择'"
            class="w-full"
            size="default"
          >
            <el-option
              v-for="opt in f.options || []"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
          <!-- 密码 -->
          <el-input
            v-else-if="f.type === 'password'"
            v-model="form[f.key]"
            type="password"
            show-password
            :disabled="readonly"
            :placeholder="f.placeholder || '请输入'"
          />
          <!-- 文本 -->
          <el-input
            v-else
            v-model="form[f.key]"
            :disabled="readonly"
            :placeholder="f.placeholder || '请输入'"
          />
        </div>
      </div>
    </div>

    <!-- 底部操作 -->
    <div class="px-14px py-10px border-t border-[var(--el-border-color-lighter)] flex justify-end gap-10px">
      <template v-if="status === 'PENDING'">
        <span class="mr-auto text-[0.75rem] text-[var(--el-text-color-secondary)] self-center">
          确认后将正式创建，请核对无误
        </span>
        <el-button size="default" @click="onCancel" :loading="canceling">取消</el-button>
        <el-button size="default" type="primary" @click="onConfirm" :loading="confirming">确认创建</el-button>
      </template>
      <div v-else class="text-[0.85rem]" :class="statusClass">
        <el-icon class="mr-4px align-middle"><component :is="statusIcon" /></el-icon>
        {{ statusText }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PropType, reactive, ref, computed } from 'vue'
import { ChatMessageApi, ChatMessageVO } from '@/api/ai/chat/message'
import { DocumentAdd, CircleCheck, CircleClose } from '@element-plus/icons-vue'

const props = defineProps({
  message: {
    type: Object as PropType<ChatMessageVO>,
    required: true
  }
})

const emit = defineEmits(['onConfirmed'])
const msg = useMessage()

const card = computed(() => props.message.card!)
const status = ref<string>(props.message.card?.status || 'PENDING')
const confirming = ref(false)
const canceling = ref(false)

// 初始化表单回显
const form = reactive<Record<string, string>>({})
props.message.card?.fields?.forEach((f) => {
  form[f.key] = f.value ?? ''
})

const readonly = computed(() => status.value !== 'PENDING')
const statusText = computed(() => {
  if (status.value === 'CONFIRMED') return '已确认并创建成功'
  if (status.value === 'CANCELED') return '已取消'
  return ''
})
const statusClass = computed(() => {
  if (status.value === 'CONFIRMED') return 'text-[var(--el-color-success)]'
  if (status.value === 'CANCELED') return 'text-[var(--el-text-color-secondary)]'
  return ''
})
const statusIcon = computed(() => {
  if (status.value === 'CONFIRMED') return CircleCheck
  if (status.value === 'CANCELED') return CircleClose
  return CircleCheck
})

/** 校验必填 */
const validate = () => {
  for (const f of card.value.fields || []) {
    if (f.required && !String(form[f.key] ?? '').trim()) {
      msg.error(`请填写「${f.label}」`)
      return false
    }
  }
  const mobile = form['mobile']
  if (mobile && !/^1\d{10}$/.test(mobile)) {
    msg.error('手机号格式不正确')
    return false
  }
  return true
}

/** 确认创建 */
const onConfirm = async () => {
  if (!validate()) return
  confirming.value = true
  try {
    await ChatMessageApi.confirmCard(props.message.id as number, { ...form })
    status.value = 'CONFIRMED'
    msg.success('用户创建成功')
    emit('onConfirmed')
  } catch (e) {
    // 错误已由拦截器提示
  } finally {
    confirming.value = false
  }
}

/** 取消 */
const onCancel = () => {
  status.value = 'CANCELED'
  emit('onConfirmed')
}
</script>
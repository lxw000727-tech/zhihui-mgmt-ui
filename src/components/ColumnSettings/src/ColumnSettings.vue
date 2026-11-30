<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { ElButton, ElCheckbox, ElPopover } from 'element-plus'
import { Icon } from '@/components/Icon'
import type { ColumnItem } from './types'

/**
 * 列设置（02 规范 S9）
 * - 列显隐勾选、拖拽排序、恢复默认
 * - 用户选择存 localStorage（按页面 storageKey 隔离）；默认列集由页面在 columns 中声明（visible !== false）
 * - 本期只做显隐与顺序，不做列宽记忆；列头排序不进本期（预留：排序由后端参数驱动，与本组件无关）
 * 约束：组件只认识列的 key/label，不认识任何表格字段。
 */
const STORAGE_PREFIX = 'ap-columns:'

const props = withDefaults(
  defineProps<{
    /** 页面唯一 key（建议用路由 name），localStorage 隔离用 */
    storageKey: string
    /** 页面声明的列（顺序即默认顺序） */
    columns: ColumnItem[]
  }>(),
  {}
)

const emit = defineEmits<{
  (e: 'update:modelValue', visibleKeys: string[]): void
  (e: 'reset'): void
}>()

/** 内部有序状态：key + checked */
const order = ref<Array<{ key: string; checked: boolean }>>([])

const defaultOrder = (): Array<{ key: string; checked: boolean }> =>
  props.columns.map((c) => ({ key: c.key, checked: c.visible !== false }))

const storagePath = () => `${STORAGE_PREFIX}${props.storageKey}`

const persist = () => {
  try {
    localStorage.setItem(storagePath(), JSON.stringify(order.value))
  } catch {
    /* 存储不可用时静默降级（仅会话内生效） */
  }
}

const restore = () => {
  let saved: Array<{ key: string; checked: boolean }> | null = null
  try {
    saved = JSON.parse(localStorage.getItem(storagePath()) || 'null')
  } catch {
    saved = null
  }
  if (Array.isArray(saved) && saved.length) {
    // 只保留页面仍声明的 key；页面新增的列按默认顺序补到末尾
    const known = new Set(props.columns.map((c) => c.key))
    const kept = saved.filter((s) => known.has(s.key)).map((s) => ({ ...s }))
    const keptKeys = new Set(kept.map((s) => s.key))
    props.columns.forEach((c) => {
      if (!keptKeys.has(c.key)) kept.push({ key: c.key, checked: c.visible !== false })
    })
    order.value = kept
  } else {
    order.value = defaultOrder()
  }
}

restore()

const visibleKeys = computed(() => order.value.filter((o) => o.checked).map((o) => o.key))

const sync = () => {
  persist()
  emit('update:modelValue', visibleKeys.value)
}

watch(visibleKeys, (keys) => emit('update:modelValue', keys), { immediate: true })

const reset = () => {
  order.value = defaultOrder()
  sync()
  emit('reset')
}

/* 拖拽排序（HTML5 draggable） */
const draggingKey = ref<string | null>(null)
const onDragStart = (key: string) => (e: DragEvent) => {
  draggingKey.value = key
  e.dataTransfer?.setData('text/plain', key)
}
const onDrop = (targetKey: string) => (e: DragEvent) => {
  e.preventDefault()
  const from = draggingKey.value
  draggingKey.value = null
  if (!from || from === targetKey) return
  const next = [...order.value]
  const fromIdx = next.findIndex((o) => o.key === from)
  const toIdx = next.findIndex((o) => o.key === targetKey)
  if (fromIdx < 0 || toIdx < 0) return
  const [moved] = next.splice(fromIdx, 1)
  next.splice(toIdx, 0, moved)
  order.value = next
  sync()
}
</script>

<template>
  <ElPopover placement="bottom-end" :width="240" trigger="click">
    <template #reference>
      <ElButton link>
        <Icon :size="16" icon="ep:setting" />
        列设置
      </ElButton>
    </template>

    <div class="ap-column-settings">
      <div class="ap-column-settings__header">
        <span>显示列</span>
        <ElButton link type="primary" @click="reset">恢复默认</ElButton>
      </div>
      <div
        v-for="item in order"
        :key="item.key"
        class="ap-column-settings__row"
        :class="{ 'is-dragging': draggingKey === item.key }"
        draggable="true"
        @dragstart="onDragStart(item.key)"
        @dragover.prevent
        @drop="onDrop(item.key)"
      >
        <Icon class="ap-column-settings__grip" :size="14" icon="ep:rank" />
        <ElCheckbox
          :model-value="item.checked"
          @update:model-value="
            (v: boolean | string | number) => {
              item.checked = !!v
              sync()
            }
          "
        >
          {{ props.columns.find((c) => c.key === item.key)?.label ?? item.key }}
        </ElCheckbox>
      </div>
    </div>
  </ElPopover>
</template>

<style lang="scss" scoped>
.ap-column-settings {
  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: var(--ap-space-2);
    margin-bottom: var(--ap-space-1);
    border-bottom: 1px solid var(--el-border-color-lighter);
    font-size: 13px;
    color: var(--el-text-color-regular);
  }

  &__row {
    display: flex;
    align-items: center;
    padding: 2px 0;
    cursor: grab;

    &.is-dragging {
      opacity: 0.5;
    }
  }

  &__grip {
    margin-right: var(--ap-space-1);
    color: var(--el-text-color-placeholder);
  }
}
</style>

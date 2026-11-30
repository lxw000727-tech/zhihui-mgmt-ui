<script lang="ts" setup>
import { ElButton, ElTag } from 'element-plus'
import type { FilterTag } from './types'

/**
 * 已生效条件标签（02 规范 S4）
 * - 每个非空筛选项一个标签（closable），点 × 单独移除并即时刷新（由页面在 remove 里做）
 * - 行尾「清空全部」
 * - 标签显示名 = 字段 label + 选择项 label（由页面组装成 FilterTag 传入）
 * 约束：组件只渲染数组与抛事件，不认识任何具体字段。
 */
defineOptions({ name: 'ActiveFilterTags' })

withDefaults(
  defineProps<{
    tags: FilterTag[]
    /** 是否显示「清空全部」 */
    showClear?: boolean
    clearText?: string
  }>(),
  { showClear: true, clearText: '清空全部' }
)

const emit = defineEmits<{
  (e: 'remove', key: string): void
  (e: 'clear'): void
}>()
</script>

<template>
  <div v-if="tags.length" class="ap-active-filters">
    <ElTag
      v-for="tag in tags"
      :key="tag.key"
      class="ap-active-filters__tag"
      closable
      disable-transitions
      @close="emit('remove', tag.key)"
    >
      {{ tag.label }}
    </ElTag>
    <ElButton v-if="showClear" class="ap-active-filters__clear" link @click="emit('clear')">
      {{ clearText }}
    </ElButton>
  </div>
</template>

<style lang="scss" scoped>
.ap-active-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ap-space-2);
  margin-bottom: var(--ap-space-3);

  &__tag {
    /* 胶囊灰底，× 悬停加深（03 §C5） */
    border: none;
    border-radius: 999px;
    background-color: var(--el-fill-color);
    color: var(--el-text-color-regular);

    &:deep(.el-tag__close) {
      transition: color 0.2s ease;

      &:hover {
        color: var(--el-text-color-primary);
      }
    }
  }

  &__clear {
    font-size: 12px;
  }
}
</style>

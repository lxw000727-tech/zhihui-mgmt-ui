<script lang="ts" setup>
import { ElButton, ElCollapseTransition, ElForm, ElFormItem } from 'element-plus'
import { Icon } from '@/components/Icon'

/**
 * 检索区（02 规范 S1–S3 / 03 §C5）
 * - 默认区：关键字框（keyword 插槽，第一位）+ 4–6 个默认字段（default 插槽）
 * - 高级区：默认收起，advanced 插槽；展开不清空、收起不丢条件（页面模型不随折叠变化）
 * - 检索区右端：搜索 / 重置（actions 插槽）+ 内置「高级筛选」切换
 * - 提交方式：表单级 @submit.prevent，输入框回车即触发 submit（不逐输入框挂 @keyup.enter）
 * 约束：组件只负责布局与事件，不持有任何页面请求参数。
 */
defineOptions({ name: 'FilterBar' })

const props = withDefaults(
  defineProps<{
    /** 高级区展开状态（v-model:expanded） */
    expanded?: boolean
    /** 是否显示「高级筛选」切换 */
    showAdvanced?: boolean
    /** 字段 label 宽度，统一 80px */
    labelWidth?: string
  }>(),
  { expanded: false, showAdvanced: true, labelWidth: '80px' }
)

const emit = defineEmits<{
  (e: 'update:expanded', value: boolean): void
  (e: 'submit'): void
}>()

const toggleExpanded = () => emit('update:expanded', !props.expanded)
</script>

<template>
  <ElForm
    class="ap-filter-bar"
    :inline="true"
    :label-width="labelWidth"
    @submit.prevent="emit('submit')"
  >
    <slot name="keyword"></slot>
    <slot></slot>
    <ElFormItem v-if="showAdvanced || $slots.actions" class="ap-filter-bar__actions">
      <slot name="actions" :expanded="expanded"></slot>
      <ElButton v-if="showAdvanced" class="ap-filter-bar__toggle" link type="primary" @click="toggleExpanded">
        高级筛选
        <Icon
          class="ap-filter-bar__arrow"
          :class="{ 'is-expanded': expanded }"
          :size="14"
          icon="ep:arrow-down"
        />
      </ElButton>
    </ElFormItem>
    <ElCollapseTransition>
      <div v-show="expanded" class="ap-filter-bar__advanced">
        <slot name="advanced"></slot>
      </div>
    </ElCollapseTransition>
  </ElForm>
</template>

<style lang="scss" scoped>
.ap-filter-bar {
  width: 100%;

  /* 检索区"隐形"：无底色无边框，只靠留白与表格分隔（03 §C5） */
  &__actions {
    margin-right: 0;
  }

  &__toggle {
    padding: 0 4px;
  }

  &__arrow {
    transition: transform 0.2s ease;

    &.is-expanded {
      transform: rotate(180deg);
    }
  }

  &__advanced {
    flex-basis: 100%;
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    row-gap: 0;
    margin-top: var(--ap-space-2);
    padding-top: var(--ap-space-2);
    border-top: 1px solid var(--el-border-color-lighter);
  }
}
</style>

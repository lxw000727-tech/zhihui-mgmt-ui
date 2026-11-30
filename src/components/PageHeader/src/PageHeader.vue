<script lang="ts" setup>
/**
 * 页面大标题（03 §C2）
 * - H1 22px/600/#1d1d1f；副描述 13px/次级灰；右侧动作插槽
 * - 列表页头部规范：大标题 + 一行描述 → 下留白 16px 接检索区
 */
defineOptions({ name: 'PageHeader' })

defineProps<{
  title: string
  subtitle?: string
}>()
</script>

<template>
  <div class="ap-page-header">
    <div class="ap-page-header__main">
      <h1 class="ap-page-header__title">{{ title }}</h1>
      <p v-if="subtitle" class="ap-page-header__subtitle">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.extra" class="ap-page-header__extra">
      <slot name="extra"></slot>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.ap-page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--ap-space-4);
  margin-bottom: var(--ap-space-4);

  &__title {
    font-size: 22px;
    font-weight: 600;
    line-height: 1.3;
    color: #1d1d1f;
    margin: 0;
  }

  &__subtitle {
    margin-top: var(--ap-space-1);
    font-size: 13px;
    line-height: 1.5;
    color: var(--el-text-color-secondary);
  }

  &__extra {
    display: flex;
    align-items: center;
    gap: var(--ap-space-2);
  }
}
</style>

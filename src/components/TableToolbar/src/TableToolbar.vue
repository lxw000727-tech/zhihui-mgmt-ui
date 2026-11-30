<script lang="ts" setup>
/**
 * 表格工具条（02 规范 S5）
 * - 左侧：批量操作（仅勾选后出现，由页面控制显示）
 * - 右侧：主操作「新增」（primary，每页至多一个）+ 辅助操作（导出、列设置，plain）
 * 约束：只做布局，不内置任何按钮。
 */
defineOptions({ name: 'TableToolbar' })
</script>

<template>
  <div class="ap-table-toolbar">
    <div class="ap-table-toolbar__left">
      <slot name="left"></slot>
    </div>
    <div class="ap-table-toolbar__right">
      <slot></slot>
      <slot name="aux"></slot>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.ap-table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ap-space-3);
  margin-bottom: var(--ap-space-3);

  &__left,
  &__right {
    display: flex;
    align-items: center;
    gap: var(--ap-space-2);
  }
}
</style>

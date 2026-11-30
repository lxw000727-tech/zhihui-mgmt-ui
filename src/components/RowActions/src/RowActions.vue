<script lang="ts" setup>
import { computed } from 'vue'
import { ElButton, ElDropdown, ElDropdownItem, ElDropdownMenu, ElMessageBox } from 'element-plus'
import type { RowAction } from './types'

/**
 * 行操作收纳（03 §4）
 * - 直出 ≤ max（默认 3）；其余收进「更多」下拉，item 与直出按钮同一权限判定（由页面通过 hidden 传入）
 * - 直出位优先级由页面在数组顺序里体现：详情 > 编辑 > 该页最高频业务动作
 * - 破坏性动作（type='danger'）在「更多」内用红色文字；confirm 有值时二次确认
 * 约束：组件只认 label/onClick/类型，不认识任何业务接口。
 */
defineOptions({ name: 'RowActions' })

const props = withDefaults(
  defineProps<{
    actions: RowAction[]
    max?: number
    /** 直出按钮尺寸 */
    size?: 'small' | 'default' | 'large'
  }>(),
  { max: 3, size: 'small' }
)

const visible = computed(() => (props.actions || []).filter((a) => !a.hidden))
const direct = computed(() => visible.value.slice(0, props.max))
const more = computed(() => visible.value.slice(props.max))

const run = async (action: RowAction) => {
  if (action.disabled) return
  if (action.confirm) {
    try {
      await ElMessageBox.confirm(action.confirm, '操作确认', { type: 'warning' })
    } catch {
      return
    }
  }
  action.onClick?.()
}
</script>

<template>
  <div class="ap-row-actions" @click.stop>
    <ElButton
      v-for="action in direct"
      :key="action.label"
      link
      :size="size"
      :type="action.type"
      :disabled="action.disabled"
      @click="run(action)"
    >
      {{ action.label }}
    </ElButton>
    <ElDropdown v-if="more.length" trigger="click" class="ap-row-actions__more">
      <ElButton link :size="size" type="primary">更多</ElButton>
      <template #dropdown>
        <ElDropdownMenu>
          <ElDropdownItem
            v-for="action in more"
            :key="action.label"
            :disabled="action.disabled"
            :class="{ 'ap-row-actions__danger': action.type === 'danger' }"
            @click="run(action)"
          >
            {{ action.label }}
          </ElDropdownItem>
        </ElDropdownMenu>
      </template>
    </ElDropdown>
  </div>
</template>

<style lang="scss" scoped>
.ap-row-actions {
  display: inline-flex;
  align-items: center;
  gap: var(--ap-space-2);
  white-space: nowrap;

  :deep(.ap-row-actions__danger) {
    color: var(--status-error);
  }
}
</style>

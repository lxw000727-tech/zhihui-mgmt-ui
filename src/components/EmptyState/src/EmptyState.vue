<script lang="ts" setup>
import { ElButton } from 'element-plus'
import { Icon } from '@/components/Icon'

/**
 * 统一空状态（02 规范 S8），两态：
 * 1. 无数据：提示语 + 主操作引导（showCreate 时「新增第一笔」）
 * 2. 筛选未命中（filtered=true）：「未找到匹配结果」+「清空筛选」
 * 用于 el-table 的 #empty 插槽，替代各页默认「暂无数据」。
 */
defineOptions({ name: 'EmptyState' })

withDefaults(
  defineProps<{
    /** 是否处于「筛选未命中」态（有生效条件且 total=0） */
    filtered?: boolean
    title?: string
    description?: string
    /** 无数据态是否显示「新增第一笔」引导（需有新增权限） */
    showCreate?: boolean
    createText?: string
    clearText?: string
  }>(),
  {
    filtered: false,
    title: '',
    description: '',
    showCreate: false,
    createText: '新增第一笔',
    clearText: '清空筛选'
  }
)

const emit = defineEmits<{
  (e: 'create'): void
  (e: 'clear'): void
}>()
</script>

<template>
  <div class="ap-empty-state">
    <Icon class="ap-empty-state__icon" :size="44" icon="ep:folder-opened" />
    <div class="ap-empty-state__title">
      {{ title || (filtered ? '未找到匹配结果' : '暂无数据') }}
    </div>
    <div v-if="description" class="ap-empty-state__desc">{{ description }}</div>
    <div class="ap-empty-state__actions">
      <ElButton v-if="filtered" @click="emit('clear')">{{ clearText }}</ElButton>
      <ElButton v-else-if="showCreate" type="primary" @click="emit('create')">
        {{ createText }}
      </ElButton>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.ap-empty-state {
  padding: var(--ap-space-6) 0;
  text-align: center;
  color: var(--el-text-color-secondary);

  &__icon {
    color: var(--el-text-color-placeholder);
  }

  &__title {
    margin-top: var(--ap-space-2);
    font-size: 14px;
    color: var(--el-text-color-regular);
  }

  &__desc {
    margin-top: var(--ap-space-1);
    font-size: 12px;
  }

  &__actions {
    margin-top: var(--ap-space-3);
  }
}
</style>

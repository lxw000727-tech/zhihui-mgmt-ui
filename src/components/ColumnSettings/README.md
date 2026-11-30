# ColumnSettings · 列设置（02 规范 S9）

```vue
<script setup lang="ts">
import { ColumnSettings, type ColumnItem } from '@/components/ColumnSettings'
// 页面声明的列：顺序即默认顺序；visible=false 为默认隐藏
const columns: ColumnItem[] = [
  { key: 'no', label: '单号' },
  { key: 'customerName', label: '客户' },
  { key: 'totalCount', label: '总数量' },
  { key: 'remark', label: '备注', visible: false }
]
const visibleKeys = ref<string[]>([])
</script>

<template>
  <TableToolbar>
    <template #aux>
      <ColumnSettings v-model="visibleKeys" storage-key="ErpSaleOrder" :columns="columns" />
    </template>
  </TableToolbar>
  <ElTable>
    <ElTableColumn v-if="visibleKeys.includes('no')" prop="no" label="单号" />
    <!-- 其余列同法按 visibleKeys 判断；D 期封装 v-for 列渲染 -->
  </ElTable>
</template>
```

| Prop | 类型 | 说明 |
|---|---|---|
| `storageKey` | `string` | 页面唯一 key（建议路由 name），localStorage 按 `ap-columns:<key>` 隔离 |
| `columns` | `ColumnItem[]` | 页面声明的列（`{ key, label, visible? }`） |

- `v-model`：当前可见列 key（按拖拽后的顺序）。
- 功能：显隐勾选、拖拽排序、恢复默认。本期不做列宽记忆、不做列头排序（S7：排序不进本期）。
- 页面新增列自动按默认顺序补到末尾；页面删列自动从缓存剔除。

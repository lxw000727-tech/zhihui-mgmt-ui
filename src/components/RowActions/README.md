# RowActions · 行操作收纳（03 §4，直出 ≤3）

```vue
<script setup lang="ts">
import { RowActions, type RowAction } from '@/components/RowActions'
const rowActions = (row): RowAction[] => [
  { label: '详情', onClick: () => openDetail(row) },
  { label: '编辑', onClick: () => openForm(row), hidden: !checkPermi(['xxx:update']) },
  { label: '审核', onClick: () => handleAudit(row) },               // 该页最高频业务动作占第 3 位
  { label: '反审核', onClick: () => handleUnAudit(row) },
  { label: '下推生产工单', onClick: () => handlePush(row) },
  { label: '删除', type: 'danger', confirm: '确认删除该单据？', onClick: () => handleDelete(row) }
]
</script>

<template>
  <ElTableColumn label="操作" fixed="right" width="180">
    <template #default="{ row }"><RowActions :actions="rowActions(row)" /></template>
  </ElTableColumn>
</template>
```

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `actions` | `RowAction[]` | — | 按顺序：详情 > 编辑 > 最高频动作；`hidden` 由页面按权限/状态算好 |
| `max` | `number` | `3` | 直出上限，其余进「更多」 |
| `size` | `'small' \| 'default' \| 'large'` | `'small'` | — |

规则：`type: 'danger'` 在「更多」内呈红色；`confirm` 有值时点击前二次确认；操作列宽 ≤180px。

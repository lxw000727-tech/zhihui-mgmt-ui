# PageHeader · 页面大标题（03 §C2）

```vue
<template>
  <PageHeader title="销售订单" subtitle="全部订单与出库进度">
    <template #extra>
      <ElButton plain @click="handleExport">导出</ElButton>
    </template>
  </PageHeader>
  <FilterBar … />
</template>
```

| Prop | 类型 | 说明 |
|---|---|---|
| `title` | `string` | 必填；H1 22px/600 |
| `subtitle` | `string` | 一行描述，13px 次级灰 |

插槽 `extra`：右侧动作。每页有且仅有一个大标题；页头 24px → 检索区 → 16px → 表格。

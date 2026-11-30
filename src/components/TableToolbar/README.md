# TableToolbar · 表格上方工具条（02 规范 S5）

```vue
<template>
  <TableToolbar>
    <template #left>
      <!-- 批量操作：仅勾选后出现 -->
      <ElButton v-if="selectedRows.length" type="danger" plain @click="handleBatchDelete">批量删除</ElButton>
    </template>
    <!-- default 插槽 = 主操作：每页至多一个 primary -->
    <ElButton v-hasPermi="['xxx:create']" type="primary" @click="openForm">新增</ElButton>
    <!-- aux 插槽 = 辅助操作：导出 / 列设置 -->
    <template #aux>
      <ElButton v-hasPermi="['xxx:export']" plain @click="handleExport">导出</ElButton>
      <ColumnSettings v-model="visibleKeys" storage-key="SaleOrder" :columns="columns" />
    </template>
  </TableToolbar>
</template>
```

纯布局组件，无 props。禁止把新增/导出塞进搜索表单行；禁止一页出现两个 primary。

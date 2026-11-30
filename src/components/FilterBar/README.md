# FilterBar · 检索区（02 规范 S1–S3）

## 最小用法

```vue
<script setup lang="ts">
// 页面自己持有查询模型；组件不持有任何请求参数
const expanded = ref(false)
const query = reactive({ keyword: '', status: undefined, customer: undefined, createTime: [] })
const handleQuery = () => getList() // 页面自己的查询
</script>

<template>
  <FilterBar v-model:expanded="expanded" @submit="handleQuery">
    <template #keyword>
      <ElFormItem label="">
        <ElInput v-model="query.keyword" style="width: 320px" placeholder="单号 / 名称 / 关联单号" clearable />
      </ElFormItem>
    </template>

    <ElFormItem label="客户">
      <ElSelect v-model="query.customer" style="width: 240px" clearable />
    </ElFormItem>
    <ElFormItem label="单据状态">
      <ElSelect v-model="query.status" style="width: 240px" clearable />
    </ElFormItem>

    <template #actions>
      <ElButton type="primary" @click="handleQuery">搜索</ElButton>
      <ElButton @click="resetQuery">重置</ElButton>
    </template>

    <template #advanced>
      <ElFormItem label="创建人">
        <ElSelect v-model="query.creator" style="width: 240px" clearable />
      </ElFormItem>
    </template>
  </FilterBar>
</template>
```

## API

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `expanded` (v-model) | `boolean` | `false` | 高级区展开状态 |
| `showAdvanced` | `boolean` | `true` | 是否显示「高级筛选」切换 |
| `labelWidth` | `string` | `'80px'` | 统一 label 宽度（S6） |

| 事件 | 说明 |
|---|---|
| `submit` | 表单级提交：任意输入框回车即触发（S2） |
| `update:expanded` | 切换高级区 |

| 插槽 | 说明 |
|---|---|
| `keyword` | 关键字框（检索区第一位，建议宽 320px） |
| `default` | 默认字段区（4–6 个） |
| `actions` | 检索区右端：搜索 / 重置（不放业务操作，S5） |
| `advanced` | 高级筛选字段 |

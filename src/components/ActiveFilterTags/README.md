# ActiveFilterTags · 已生效条件标签（02 规范 S4）

```vue
<script setup lang="ts">
import { ActiveFilterTags, type FilterTag } from '@/components/ActiveFilterTags'
const tags = computed<FilterTag[]>(() => [
  ...(query.status ? [{ key: 'status', label: `单据状态：${statusLabel(query.status)}` }] : []),
  ...(query.customer ? [{ key: 'customer', label: `客户：${customerLabel(query.customer)}` }] : []),
  ...(query.createTime?.length ? [{ key: 'createTime', label: `创建时间：${query.createTime[0]} ~ ${query.createTime[1]}` }] : [])
])
// 单删：清掉该字段并刷新；清空全部：重置模型并刷新
const onRemove = (key: string) => { resetField(key); getList() }
const onClear = () => { resetQuery(); getList() }
</script>

<template>
  <ActiveFilterTags :tags="tags" @remove="onRemove" @clear="onClear" />
</template>
```

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `tags` | `FilterTag[]`（`{ key, label }`） | — | 非空筛选项数组，空数组不渲染 |
| `showClear` | `boolean` | `true` | 行尾「清空全部」 |
| `clearText` | `string` | `'清空全部'` | — |

事件：`remove(key)`、`clear()`。标签是唯一生效条件回显来源：高级筛选收起时看标签即知结果为何被过滤。

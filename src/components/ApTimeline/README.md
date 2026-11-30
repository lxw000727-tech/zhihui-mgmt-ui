# ApTimeline · 详情时间线（03 §C8）

```vue
<script setup lang="ts">
import { ApTimeline, type ApTimelineItem } from '@/components/ApTimeline'
const items = ref<ApTimelineItem[]>([
  { title: '制单', time: '2026-11-30 09:12', status: 'done', description: '张三 创建' },
  { title: '发运中', time: '2026-11-30 10:05', status: 'active' },
  { title: '签收', status: 'draft' }
])
</script>

<template>
  <ApTimeline :items="items" />
</template>
```

| Prop | 类型 | 说明 |
|---|---|---|
| `items` | `ApTimelineItem[]`（`{ title, time?, description?, status? }`） | `status` 为 §3 语义档位：`draft` 灰 / `active` 蓝 / `done` 绿 / `error` 红，默认 `done` |

节点色与状态标签色义一致（共用 `--status-*` 变量）。D 期把发运节点 / BPM 流程 / 操作日志三处统一到本组件。

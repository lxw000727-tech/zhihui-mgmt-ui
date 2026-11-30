# DictTag · 语义映射层（03 §3，opt-in）

```vue
<!-- 现有用法不变（零变化） -->
<DictTag :type="DICT_TYPE.ERP_SALE_ORDER_STATUS" :value="row.status" />

<!-- 语义模式：按 草稿灰 / 进行中蓝 / 完成绿 / 异常红 统一色义 -->
<DictTag :type="DICT_TYPE.ERP_SALE_ORDER_STATUS" :value="row.status" semantic />
```

```ts
// 显式映射优先（D 期按字典实际值登记）；未命中按 label 关键词兜底
import { EXPLICIT_SEMANTIC, resolveSemantic } from '@/components/DictTag'
EXPLICIT_SEMANTIC['erp_sale_order_status'] = { '10': 'draft', '20': 'active', '30': 'done' }
resolveSemantic('erp_sale_order_status', '10', '已取消') // → 'draft'（取消归灰档）
```

| Prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `semantic` | `boolean` | `false` | 开启后忽略字典 colorType/cssClass，走 `--status-*` 语义色 |

兜底表见 `src/semantic.ts`（驳回/异常/超期/红冲/失败→红；完成/已审/已签/全部→绿；进行/部分/在途→蓝；草稿/待/未/取消/作废→灰）。不改 `system_dict_data`。

# AI 起草销售订单预填页 最终报告

- 日期：2026-12-04
- 仓库：`E:\xm\tuopu-ui`（main）
- 开工前端 HEAD：`dda0d71`（smokeplus 总报告）
- 后端实际 HEAD：`1512f30e`（任务提示 8df564a1，实际仓库 HEAD 与提示不一致，以实际为准）
- 验证实例：后端 **48085**（当前 jar，租户 1，关闭风险验证码阈值）、前端 **8083**；48082 未重启/未占用
- 约束：未改后端、未改账号密码、未写租户 100

## 一、入口选址

**销售订单列表页工具栏**增加「AI 起草」与「我的草稿」。

理由：目标单据即销售订单，可直接复用现有 `SaleOrderForm`、客户/产品/结算账户选择器及校验链，避免在 AI 聊天页另造一套上下文；起草后立即进入订单表单，人工核对路径最短。

## 二、接口契约（施工依据）

来源：`out/overnight-work/final-report-draftorder.md` + 当前 `AiSaleOrderDraftController`。

| 接口 | 请求 | 响应 |
| --- | --- | --- |
| `POST /ai/sale-order/draft/create` | `content` 必填；`conversationId` 可选 | `id/sourceText/aiDraftFlag/status/submittedOrderId/content{customerId,customerName,remark,items[{productId,productName,productUnitId,count,price}]}` |
| `GET /ai/sale-order/draft/get?id=` | `id` | 同上 |
| `POST /ai/sale-order/draft/submit` | `id` + 客户/备注/items 可选 | `draftId/orderId/duplicated` |

权限：create/get 登录；submit `erp:sale-order:create`。错误码：客户不存在 `1040012000`、数量≤0 `1020201013`、单价负 `1020201015`、他人草稿 `1040012007`、无权限 `403`。

## 三、落地内容

### 入口与起草
- `src/views/erp/sale/order/index.vue`：工具栏「AI 起草」「我的草稿」。
- `components/AiDraftCreateDialog.vue`：自然语言输入、起草 loading、失败直接展示后端通知（`ElNotification` 原文，非笼统失败）。
- `src/api/ai/saleOrderDraft.ts`：三接口封装，字段按契约。

### 预填表单（复用现有表单）
- `SaleOrderForm.vue` 新增 `draft` 模式 / `openDraft`：先走现有 `open('create')` 初始化主数据列表、默认账户，再预填客户/备注/产品行/数量/单价，订单时间取当前。
- 客户、产品仍走现有 `el-select` 主数据选择器，按契约 ID 回填。
- 校验仍用现有 `formRules` + itemForm 校验；提交按钮改「提交正式订单」。
- 改动标记：客户/备注黄底；明细产品/数量/单价/备注在 `SaleOrderItemForm` 按「当前值 ≠ 草稿原值」加 `.ai-draft-modified`，新增行视为修改；改回原值标记消失；顶部图例说明。
- 提交：调 submit 契约；成功后用 `orderId` 查 `GET /erp/sale-order/get` 取正式单号，message 提示并打开正式订单详情（详情即跳转入口）。
- duplicated：warning「该草稿已生成正式单 X，未重复创建」，不按错误处理。

### 我的草稿（降级）
- `components/AiDraftListDialog.vue` + `draftCache.ts`：按用户 ID 隔离的本机起草索引，逐个 `GET` 校验归属；展示起草时间、原始输入、客户、行数/金额、状态；支持输入草稿编号打开任意本人草稿。
- 因后端无列表接口，**不能展示其他设备/会话创建的服务端全量草稿**；见差异与遗留。

## 四、验收实测（zhangwei / 租户 1 / 48085）

| # | 场景 | 结果 | 证据 |
| --- | --- | --- | --- |
| 1 | 一句话起草 | 草稿 6：客户 6057、产品 7217、数量 10、单价 100、备注「AI前端验收」；预填表单打开 | `draft-prefill-before-edit.png` |
| 2 | 改数量 10→12 | `.ai-draft-modified` 数量 1；改回 10 后 0 | `draft-prefill-modified.png` |
| 3 | 提交 | 正式单 **15112 / XSDD20261204000001**，详情打开；DB diff `items[0].count 10→12` | `draft-submit-detail.png` |
| 4 | 非法客户 | 通知原文「客户(不存在客户ABC)在系统中不存在，请先维护客户」 | `draft-invalid-customer.png` |
| 5 | 重复提交 | 草稿 5 外部先提交得 15113；原表单再提交 → warning「该草稿已生成正式单 XSDD20261204000002，未重复创建」，无第二单 | `draft-duplicated.png` |
| 6 | 我的草稿 + 继续编辑 | 草稿 7 出现在列表；数量 11 提交得 **15114 / XSDD20261204000003**，diff `10→11` | `draft-list.png`、`draft-list-submit.png` |
| 7 | 归属校验 | zhangwei 按编号打开 admin 草稿 4 → 「无权访问他人的 AI 销售订单草稿」，不打开预填页 | `draft-ownership-denied.png` |
| 8 | 负数量提交 | `1020201013`「销售订单明细(7217)数量必须大于 0」，与手工建单同码 | API 实测 |

测试数据（租户 1）：草稿 5/6/7（zhangwei），正式单 15112/15113/15114；冒烟用例额外创建 admin 草稿 8–11（无删除接口，保留为测试数据）。

## 五、冒烟与门禁

- 新增 `tests/smoke/ai-draft.spec.ts` 2 条：入口可达；预填页渲染 + 改动标记出现/回退。
- 全量 `pnpm test:smoke`：**144 passed / 0 failed**（1 setup + 115 页 + 26 原有 + 2 AI），两轮 8.1m / 7.1m。
- `pnpm ts:check`：**0 error**。
- `pnpm lint:eslint:check`：**0 error / 0 warning**。
- `pnpm build:local`：成功 16.99s。
- 未删除/放宽既有用例。

## 六、契约差异与遗留

1. **无草稿列表接口（阻塞完整验收）**：后端仅有 create/get/submit，报告也明确“未做列表/删除接口”。按“契约优先”未伪造服务端列表；前端降级为本机索引 + 按编号打开，服务端仍用 get 校验归属。后端补 `page/list` 后即可替换。
2. **submit 响应无正式单号**：只有 `orderId`；前端提交后调 `GET /erp/sale-order/get` 取 `no` 展示/详情。
3. **正式订单无 AI 标记字段**：`aiDraftFlag` 仅存在于草稿；正式订单列表/详情不展示 AI 标记，只在起草表单提示，符合契约无字段的兜底口径。
4. **后端 HEAD 不一致**：任务提示 8df564a1，实际 `1512f30e`；已按实际接口验证。
5. **遗留测试草稿**：冒烟创建 admin 草稿 8–11，无删除接口，保留；未写租户 100。
6. 草稿列表的时间来自本机记录；按编号打开的服务端旧草稿无 `createTime` 字段，显示兜底。

## 七、提交

| 内容 | 提交 |
| --- | --- |
| 契约与基线 | `8d8ab25` |
| AI 起草核心（入口/预填/标记/提交/列表） | `6e6dea5` |
| AI 起草冒烟 | `9aa68a4` |
| 本报告 | 提交后最终 HEAD 以交付回复为准 |
# AI 起草销售订单预填页 进度

## 阶段 0 · 契约与基线（2026-12-04）

- 开工前端 HEAD：`dda0d71`（smokeplus 总报告提交）；工作区干净。
- 门禁基线：vue-tsc 0 error；eslint 0 error / 0 warning；`pnpm test:smoke` 142 passed（smokeplus 收尾实测）。
- 后端实际 HEAD：`1512f30e`（用户提示 8df564a1，实际仓库 HEAD 与提示不一致，以实际为准）；jar `yudao-server.jar` 2026-12-03 22:12。
- 验证实例：后端 **48085**（同 jar，租户 1，关闭风险验证码阈值）、前端 **8083**（VITE_BASE_URL→48085）；48082 未重启/未占用。
- 契约来源：`out/overnight-work/final-report-draftorder.md`、`ai-sale-order-draft.sql`，已完整读取。

### 三接口字段表（照此施工）

| 接口 | 请求 | 响应 |
| --- | --- | --- |
| `POST /ai/sale-order/draft/create` | `content: string` 必填；`conversationId: long` 可选 | `id`、`sourceText`、`aiDraftFlag`、`status`、`submittedOrderId`、`content{customerId,customerName,remark,items[{productId,productName,productUnitId,count,price}]}` |
| `GET /ai/sale-order/draft/get?id=` | `id: long` 必填 | 同上 |
| `POST /ai/sale-order/draft/submit` | `id: long` 必填；`customerId`、`customerName`、`remark`、`items[{productId,productName,productUnitId,count,price}]` 可选 | `draftId`、`orderId`、`duplicated` |

- 权限：create/get 登录即可（归属校验）；submit `erp:sale-order:create`。
- 关键错误码：`1040012000` 客户不存在；`1020201013` 明细数量必须大于 0；`1020201015` 单价不能为负；`1040012007` 无权访问他人草稿；`403` 无 submit 权限。
- 草稿表：`ai_sale_order_draft`，字段 `tenant_id/user_id/conversation_id/source_text/draft_json/ai_draft_flag/status(0草稿,1已提交,2提交中)/submitted_order_id/submit_diff`，归属由后端校验。
- **契约差异（重要）**：后端报告与当前 Controller **只有 create/get/submit 三个接口，没有草稿列表接口**；提示词要求「我的草稿列表」按契约优先原则不能自造服务端列表。前端将实现「本机起草索引 + 按编号打开」的降级版，并在最终报告单列未完成项与后端缺口。
- 其他契约差异：submit 响应不含正式单号（只有 orderId），前端提交后调 `GET /erp/sale-order/get` 取 `no` 用于提示/详情；采购/产品均按 ID 回填现有选择器。

## 阶段 1 · 入口、起草、预填、改动标记、提交（2026-12-04）

- 入口选在销售订单列表工具栏：AI 起草 / 我的草稿。理由：目标单据就是销售订单，可复用现有 `SaleOrderForm`、客户/产品/结算账户选择器与校验，不用在 AI 聊天页另造上下文。
- 新增 `src/api/ai/saleOrderDraft.ts`（create/get/submit，字段严格按契约）；`AiDraftCreateDialog`（自然语言输入 + loading + 后端原文提示）；`draftCache.ts`（本机草稿索引）。
- `SaleOrderForm` 增加 draft 模式：`openDraft` 调用现有 `open('create')` 初始化主数据后预填 `customerId/remark/items/count/price`，订单时间取当前；提交按钮改「提交正式订单」，走 `submit` 契约接口，成功后取 `orderId` 查正式单号并打开正式详情。
- 改动标记：客户/备注用黄底；明细产品/数量/单价/备注在 `SaleOrderItemForm` 用 `:class` 对比草稿原值，新增行视为修改；改回原值标记消失。
- duplicated：`result.duplicated` 用 warning 提示「该草稿已生成正式单 X，未重复创建」，不当错误。
- 契约差异：submit 响应无正式单号 → 调 `GET /erp/sale-order/get` 取 `no`；正式订单 VO 无 AI 标记字段 → 只在草稿表单提示，报告注明。

## 阶段 2 · 我的草稿（降级实现）

- 后端只有按 id 查询，无列表接口；按契约优先原则不伪造服务端列表。实现 `AiDraftListDialog`：本机起草索引（localStorage，按用户 ID 隔离）+ 逐个 `GET` 校验，列出起草时间/原始输入/客户/行数金额/状态；支持输入本人草稿编号打开任意草稿；打开时服务端仍做归属校验。
- 该块为**部分完成**：不能展示其他设备/会话创建的服务端全量草稿；后端补 `page/list` 接口后可替换数据源。

## 阶段 3 · 实测验收（zhangwei，租户 1，48085/8083）

1. 一句话起草：草稿 6，客户 6057、产品 7217、数量 10、单价 100、备注「AI前端验收」；预填表单打开，截图 `draft-prefill-before-edit.png`。
2. 改数量 10→12：`.ai-draft-modified` 数量 1；改回 10：0；截图 `draft-prefill-modified.png`。
3. 提交草稿 6：正式单 15112（XSDD20261204000001），detail 打开；DB diff `items[0].count 10→12`。
4. 非法客户：AI 起草「不存在客户ABC」→ 全局通知原文「客户(不存在客户ABC)在系统中不存在，请先维护客户」；截图 `draft-invalid-customer.png`。
5. duplicated：草稿 5 在另一窗口先提交得 15113（XSDD20261204000002），原表单再提交 → warning「该草稿已生成正式单 XSDD20261204000002，未重复创建」，无第二张单；截图 `draft-duplicated.png`。
6. 列表：新草稿 7 出现在「我的草稿」，继续编辑数量 11 → 提交得 15114（XSDD20261204000003），diff `10→11`；截图 `draft-list.png`、`draft-list-submit.png`。
7. 归属：zhangwei 用编号打开 admin 草稿 4 → 通知「无权访问他人的 AI 销售订单草稿」，不打开预填页；截图 `draft-ownership-denied.png`。
8. 负数量提交（admin 草稿 3）：`1020201013`「销售订单明细(7217)数量必须大于 0」，与手工建单同码。
- 冒烟：新增 `tests/smoke/ai-draft.spec.ts` 2 条（入口可达、预填+标记回退）；全量 **144 passed / 0 failed**（1 setup+115 页+26 原有+2 AI），两轮 8.1m / 7.1m。
- 门禁：vue-tsc 0；eslint 0/0；`pnpm build:local` 成功 16.99s。
- 提交：核心 `6e6dea5`，冒烟 `9aa68a4`；本报告提交见文末。


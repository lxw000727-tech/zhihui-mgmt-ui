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

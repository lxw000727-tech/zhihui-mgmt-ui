# AI 可观测 + 对账处置 + 草稿列表升级 最终报告

- 日期：2026-12-04
- 仓库：`E:\xm\tuopu-ui`（main）
- 开工前端 HEAD：`84952f7`
- 后端实际 HEAD：开工 `3e730988`，过程中更新到 `ff817fe7`（契约补全批 / jar 02:36）；以实际为准
- 验证实例：后端 **48086**（当前 jar，租户 1，风险验证码阈值关闭）、前端 **8084**；48082/80 未操作
- 约束：未改后端、未改账号密码、未写租户 100

## 一、阶段结论

| 阶段 | 结论 | 提交 |
| --- | --- | --- |
| 1 AI 可观测页 | **完成** | `a1a1ffb` |
| 2 对账处置按钮 | **完成** | `2fd2aea` |
| 3 草稿列表升级 | **完成**（后端契约补全批就绪后） | `0f2703b` |
| 收尾 | 完成；全量冒烟 147×2、双零、构建成功 | 本报告 |

## 二、阶段 1：AI 可观测页（只读）

### 入口
静态隐藏路由 `/ai-audit/daily` + 「AI 大模型 / 控制台 / 模型配置」工具栏「AI 可观测」按钮，`v-hasPermi="['ai:audit:query']"`。选择原因：AI 运维上下文、入口天然仅超管可见；与对账差异页/起草入口同用“隐藏静态路由 + 业务页按钮”。

### 实现
- `src/api/ai/audit.ts`：`GET /ai/audit/daily-stats`，字段按契约。
- 页面：默认最近 14 天；>92 天前端拦截；汇总卡；按日表格；`auditTypeCounts` 原值标签；`unsupportedMetrics` 原样展示未采集项。
- 403：请求静默（无 toast/notification），页内「无权查看 AI 可观测数据」空态；其他错误显示后端 message。
- axios 增加可选 `rejectWithCode`（默认关闭，仅新页面/处置使用），不改变既有请求行为。

### 实测（8084/48086）
- admin 默认 14 天：总调用 58、独立用户日合计 9、拒答 20、2 天；12-02=37/6/12，12-03=21/3/8，与后端一致。
- 改 2026-12-02 单日：37/6/12；2026-01-01~12-04：提示「日期跨度不能超过 92 天」，不发请求。
- zhangwei 直达：403 空态，无 notification、无 console error。
- 截图：`ai-audit-admin.png`、`ai-audit-zhangwei.png`、`ai-audit-range-change.png`。
- 冒烟：`ai-audit.spec.ts` 2 条（页面渲染、403 空态）。

## 三、阶段 2：对账处置按钮

### 实现
- `recon.ts` 补 `status/handlerId/handleTime/handleRemark` 与 `disposeStockRecon`（silentError + rejectWithCode）。
- 对账页新增状态列、处置信息列（人/时间/备注）；待处理行「确认」「忽略」，整列按 `erp:stock-recon:dispose` 显隐。
- 弹窗展示差异摘要、目标状态、备注；确认 loading + 防重复。
- 成功刷新；1030606001 → message.warning「该差异已被处置」并刷新；其他错误显示后端 message。
- 处置人接口仅返回 handlerId，页面用用户简单列表解析昵称，取不到时显示「用户#id」，不编造姓名。

### 实测（hejun/wh_manager，48086）
- 测试差异 id 5/6/7/8（租户 1，batch FRONT-OBS-A/B/C/D，初始待处理）。
- id6 确认 → 已确认、何俊、备注「前端确认验收」；id7 忽略 → 已忽略；列表真实刷新。
- id8 打开确认框后外部先处置，再确认 → 后端 1030606001 → 提示「该差异已被处置」，列表刷新为已确认（`recon-disposition-conflict.png`）。
- zhangwei/wangfang（无 dispose 权限）无「确认/忽略」按钮、无操作列；因无 `erp:stock:query` 数据请求 403，出现既有全局权限 notification（不影响按钮显隐结论）。
- 截图：`recon-disposition-list.png`、`recon-disposition-done.png`、`recon-disposition-conflict.png`。
- 冒烟：`recon.spec.ts` 新增处置权限显隐用例。

## 四、阶段 3：草稿列表升级

### 探活与契约变化
- 开工旧 jar 下 `/ai/sale-order/draft/page` 返回 501；后端随后更新到 `ff817fe7`、jar 02:36，契约补全批 `final-report-draftcontract.md` 落地：
  - `GET /ai/sale-order/draft/page`（普通用户仅本人，super_admin 全部；status/createTime/userId 过滤）。
  - 响应：id/createTime/sourceSummary/customerName/totalAmount/itemCount/status/submittedOrderId/submittedOrderNo。
  - submit 响应新增 `orderNo`；`ErpSaleOrderRespVO.aiDraft` + `erp_sale_order.ai_draft`。
- 因此阶段 3 由“待跳过”转为**完成**。

### 实现
- 删除 `draftCache.ts` 本机索引；`AiDraftListDialog` 改服务端分页（状态/创建时间筛选、分页、正式单号、金额/行数、状态）。
- 列表点开按 id 取详情后进入既有预填；已提交行走「查看订单」详情。
- submit 成功直接使用响应 `orderNo`，删除多余订单查询。
- `SaleOrderVO.aiDraft`；销售订单列表订单号旁「AI 起草」标签；详情显示「该订单来源：AI 起草后人工提交」。

### 实测（zhangwei）
- 我的草稿 total=3，仅 zhangwei 本人；行含创建时间/摘要/客户/金额/状态/正式单号 XSDD20261204000001/02/03，无 admin 草稿。
- 销售订单 15112 列表显示「AI 起草」；详情提示 AI 来源。
- 截图：`draft-list-server.png`、`order-ai-detail.png`。
- 冒烟：`ai-draft.spec` 改为从服务端列表进入预填。

## 五、契约差异与说明

1. **AI 独立用户**：接口只提供按日 `distinctUsers`，无区间去重值；前端按日合计并在卡片注明「跨日可能重复」，不自行去重。
2. **处置人**：分页只返回 `handlerId`，无姓名；前端用用户简单列表映射昵称，取不到显示 `用户#id`，未编造。
3. **草稿分页路径**：实际为 `/ai/sale-order/draft/page`（非提示词示例 `/ai/sale-order-draft/page`）。
4. **后端 HEAD/jar 变化**：开工 `3e730988`，过程中契约补全批更新到 `ff817fe7`；旧 jar 在运行中被替换曾导致 classloader 异常，重启 48086 后稳定。
5. **测试差异**：id 5/6/7/8 为前端验收插入的租户 1 测试数据；已处置状态保留，未写租户 100。

## 六、门禁与冒烟

- `pnpm ts:check`：**0 error**。
- `pnpm lint:eslint:check`：**0 error / 0 warning**。
- 全量 `pnpm test:smoke`：**147 passed / 0 failed** 连续两轮（7.2m / 6.8m）；包含 1 setup + 115 页 + 26 原有 + 2 起草 + 2 AI 审计 + 1 对账处置。
- `pnpm build:local`：成功 24.15s。
- 未放宽断言、未删除既有用例。

## 七、提交与遗留

| 内容 | 提交 |
| --- | --- |
| 阶段 1 AI 可观测 | `a1a1ffb` |
| 阶段 2 对账处置 | `2fd2aea` |
| 阶段 3 草稿列表升级 | `0f2703b` |
| 本报告 | 提交后最终 HEAD 以交付回复为准 |

遗留：

- AI 独立用户跨日去重值需后端补聚合字段；当前页面已明确标注日合计口径。
- 处置人姓名依赖用户简单列表；无用户查询权限的角色显示 `用户#id`。
- 测试差异 5/6/7/8 保留在租户 1 差异表（已处置），无删除接口。
- 临时 48086/8084 已停止；48082/80 未操作。
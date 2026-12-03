# AI 可观测 + 对账处置 + 草稿列表升级 进度

## 阶段 0 · 基线（2026-12-04）

- 前端 HEAD：`84952f7`（草稿预填页批）；工作区干净。
- 门禁：vue-tsc 0；eslint 0/0；冒烟 **144 passed**（基线实测 7.0m）。
- 后端实际 HEAD：`3e730988`；jar `yudao-server.jar` 2026-12-04 01:24；任务提示 8df564a1/收尾补测批，实际以仓库为准。
- 实例：后端 **48086**（当前 jar，租户1，风险验证码阈值关闭）、前端 **8084**；48082/80 未操作。
- 契约已读：
  - `final-report-tailfix.md` 步骤4：`GET /ai/audit/daily-stats?startDate=&endDate=`，跨度≤92天，响应 `date/totalCalls/distinctUsers/refusedCount/auditTypeCounts/toolCounts/unsupportedMetrics`；权限 `ai:audit:query`（仅 super_admin）。
  - `final-report-marathon-full.md` 阶段5 + `tailfix` 步骤1：`PUT /erp/stock-recon/disposition`，请求 `{id,status(1确认/2忽略),remark}`，权限 `erp:stock-recon:dispose`；错误码 1030606001「对账差异当前状态不允许该处置」；分页返回 status/handlerId/handleTime/handleRemark。
  - 草稿分页探活：`GET /ai/sale-order/draft/page` 与 `/ai/sale-order-draft/page` 均返回 501（当前 jar 无该接口/草稿契约补全批未落地）→ 阶段3 跳过，现「我的草稿」保持本机索引。

## 阶段 1 · AI 可观测页（只读）

- 入口挂法：静态隐藏路由 `/ai-audit/daily` + 「AI 大模型 / 控制台 / 模型配置」工具栏按钮「AI 可观测」，`v-hasPermi="['ai:audit:query']"`。选这里因为 AI 运维上下文、入口天然仅超管可见；与对账差异页/起草入口同用“隐藏静态路由 + 业务页按钮”。
- 页面：默认最近 14 天；前端 >92 天拦截提示；汇总卡（区间总调用/独立用户/拒答总数/有数据天数）；按日表格；auditTypeCounts 原值标签；unsupportedMetrics 原样列出“未采集”。
- 独立用户说明：接口仅给按日去重数，前端按日合计并在卡片注明“跨日可能重复”，不自行去重/合并口径。
- 403：API 静默（不弹 toast/notification），页面展示「无权查看 AI 可观测数据」空态；其他错误展示后端 message。
- 为按业务码处理，给 axios 请求增加可选 `rejectWithCode`（默认关闭，仅新页面/处置使用），不改变既有请求行为。
- 实测（8084/48086）：
  - admin 默认 14 天：总调用 58、独立用户日合计 9、拒答 20、2 天；12-02=37/6/12，12-03=21/3/8，与后端一致。
  - 日期改为 2026-12-02 单日：37/6/12；
  - 2026-01-01~12-04：前端提示「日期跨度不能超过 92 天」，不发请求。
  - zhangwei 直达：403 空态，无 notification、无 console error。
- 截图：`ai-audit-admin.png`、`ai-audit-zhangwei.png`、`ai-audit-range-change.png`。
- 冒烟：`tests/smoke/ai-audit.spec.ts` 2 条，专项 3 passed（含 setup）；全量待阶段收尾。

## 阶段 2 · 对账处置按钮（写操作）

- 契约：`PUT /erp/stock-recon/disposition`，body `{id,status(1确认/2忽略),remark}`，权限 `erp:stock-recon:dispose`；错误码 1030606001。
- 前端：
  - `recon.ts` 补 status/handlerId/handleTime/handleRemark 字段与 `disposeStockRecon`（silentError + rejectWithCode）。
  - 对账页补状态列、处置信息列（处置人/时间/备注），待处理行显示「确认」「忽略」；`canDispose` 按权限隐藏整列。
  - 确认弹窗展示批次、产品/仓库、台账/计算/差额、目标状态，可填备注；确认按钮 loading、防重复。
  - 成功刷新；捕获 1030606001 → message.warning「该差异已被处置」并刷新；其他错误显示后端 message。
  - 处置人字段接口只给 handlerId，页面用用户简单列表解析昵称，取不到时显示「用户#id」，不编造姓名。
- 实测（hejun/wh_manager，48086/8084）：
  - 插入 3 条租户1待处理测试差异 5/6/7/8；B(id6) 确认 → 已确认 + 何俊 + 备注；C(id7) 忽略 → 已忽略；列表真实刷新。
  - 冲突：D(id8) 打开确认框后外部先处置，再确认 → 后端 1030606001 → 提示「该差异已被处置」，列表刷新为已确认（截图 `recon-disposition-conflict.png`）。
  - zhangwei/wangfang（无 dispose 权限）页面无「确认/忽略」按钮、无操作列；因无 `erp:stock:query` 数据请求返回 403，出现既有全局权限 notification（不影响按钮显隐结论）。
- 截图：`recon-disposition-list.png`、`recon-disposition-done.png`、`recon-disposition-conflict.png`。
- 冒烟：`recon.spec.ts` 新增「处置操作按权限显隐」；专项 4 passed。

## 阶段 3 · 草稿列表升级（服务端分页）

- 探活变化：开工时旧 jar 下 `/ai/sale-order/draft/page` 返回 501；后端随后更新到 HEAD `ff817fe7` / jar 02:36，新增契约补全批（`final-report-draftcontract.md`）：
  - `GET /ai/sale-order/draft/page`（普通用户仅本人，super_admin 全部；status/createTime/userId 过滤；id/createTime/sourceSummary/customerName/totalAmount/itemCount/status/submittedOrderId/submittedOrderNo）；
  - submit 响应新增 `orderNo`；
  - `ErpSaleOrderRespVO.aiDraft` + `erp_sale_order.ai_draft`。
  因此本阶段由“待跳过”转为**完成**。
- 前端升级：
  - 删除 `draftCache.ts` 本机索引；`AiDraftListDialog` 改为服务端分页（状态/创建时间筛选、分页、正式单号、金额/行数、状态标签）。
  - 列表点开时按 id 取详情后进入既有预填流程；已提交行「查看订单」→ 详情。
  - `submit` 成功直接使用响应 `orderNo`，删除多余订单查询。
  - `SaleOrderVO.aiDraft`；销售订单列表订单号旁显示「AI 起草」标签，详情显示来源提示。
- 实测（zhangwei，8084/48086）：
  - 我的草稿 total=3，仅 zhangwei 本人；行含创建时间/摘要/客户/金额/状态/正式单号 XSDD20261204000001/02/03，无 admin 草稿。
  - 销售订单 15112 列表显示「AI 起草」；详情提示「该订单来源：AI 起草后人工提交」。
  - `submit` 新响应 orderNo 已直接用于提示（代码路径）。
  - 截图：`draft-list-server.png`、`order-ai-detail.png`。
- 冒烟：`ai-draft.spec` 改为从服务端列表进入预填；全量 **147 passed / 0 failed** 连续两轮（7.2m / 6.8m）。

## 收尾门禁

- vue-tsc 0；eslint 0/0；`pnpm build:local` 成功 24.15s。
- 临时 48086/8084 已停止；48082/80 未操作；租户 100 未写。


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

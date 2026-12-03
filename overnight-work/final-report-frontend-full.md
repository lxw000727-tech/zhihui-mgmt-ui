# 前端马拉松全量批 最终报告

- 日期：2026-12-03
- 仓库：`E:\xm\tuopu-ui`（`lxw000727-tech/tuopu-ui`，main）
- 开工 HEAD：`2e297ab`（与任务要求一致）
- 验证实例：前端 `http://localhost:8081`（vite dev，接口指向临时 48083）；后端 48083（同 jar，本批结束停止）；用户 48082 未操作
- 本批范围：体验巡检 + 冒烟自动化 + 功能补齐；未改后端、未改任何账号密码、未写租户 100

## 一、阶段结论

| 阶段 | 结论 | 说明 |
| --- | --- | --- |
| 0 基线 | 完成 | HEAD/门禁/页面清单/实例核查，115 个菜单页清单落盘 |
| 1 视觉一致性 | 完成 | 115 页自动巡检；修 1 处卡片圆角；侧栏三档宽度精确 |
| 2 交互一致性 | 完成 | 加载/空态/校验/二次确认核查；修轮询重复弹错、错误空态、2 处删除确认 |
| 3 工作台角色化 | 完成 | 五账号逐号核对；快捷入口按路由+接口权限过滤；修用户名单 500 toast |
| 4 Playwright 冒烟 | 完成 | 23 条 → 后补至 26 条 smoke + 1 setup；两遍全绿 |
| 5 长列表 | 完成 | 登录日志/操作日志/销售订单核验；登录日志行高 280→40px |
| 6 AI 起草办单 | **跳过（未完成）** | 后端 `final-report-draftorder.md` 不存在，契约缺失 |
| 7 对账差异页 | 完成（只读版） | 列表/筛选/分页/空态可用；处置接口未就绪，未做按钮 |
| 8 AI 可观测 | **跳过（未完成）** | 无后端日聚合接口/报告，不以审计页冒充 |
| 9 冒烟补强 | 完成 | 对账页 + 入口链路入套件；两遍 27 passed |
| 10 收尾回归 | 完成 | 门禁不回退；全量冒烟 27 passed；报告落盘 |

## 二、修复清单

### 2.1 视觉

- `/office/bpm/manager`：流程分类卡被页面 `:deep(.el-card)` 强制 8px 圆角，另写 `rounded-lg`，与全站 12px 卡片不一致。移除强制规则并改 `rounded-xl`，复测两张卡均 12px。
- 全量 115 页：219 个卡片统一 12px/16px 间距；按钮 32px/10px、link 20px；104 个表格表头 12.5px、正文 14px、单元格 `8px 0`。BPM 流程表首列 10px 左内边距为头像对齐，保留并记录。
- 侧栏 1500/2000/2800 实测 264/294/354（±0）；搜索「发票」仅剩 财务管理→发票管理。

### 2.2 交互

- 顶栏站内信未读数轮询：加 `silentError` + try/catch，403 模拟下无 toast、只 console.warn。
- AI 图片生成 3s 轮询：接口 `silentError` + 轮询 catch，失败不再每 3 秒弹错。
- 知识文档无 `knowledgeId`：原 `message.error` 后跳转，改为页内空态「请从知识库列表进入文档管理」，不再发请求/弹错。
- `system/user/simple-list` 对业务角色返回 500：API 静默降级空数组，销售订单/出库/退货不再弹「服务器错误」。
- 删除二次确认：全量扫描 228 个删除入口、全部 delete/remove/cancel/close/invalid/void 调用；补 AI 单条消息删除、AI 角色删除 2 处（后者补成功提示）。
- 加载态：8 个核心列表 + 销售订单详情，延迟接口 2.5s 均显示 `.el-loading-mask`。
- 空态：销售订单无结果显示「暂无数据」；对账页无结果显示「暂无数据」。
- 表单校验：销售订单空提交，订单时间/客户错误在字段下方，口径与 Element 表单一致。

### 2.3 角色化

- 非 admin 首页原硬编码 9 个 MES 快捷入口，与实际权限不符。`HomeShortcuts.vue` 改为 MES+ERP+办公入口并集，按 `router.hasRoute()` + `checkPermi()` 双重过滤，最多 9 个，空态兜底。
  - admin：ERP 工作台 4 卡 + 4 区块；
  - zhangwei：销售订单/销售出库/发运单/销售退货；
  - wangfang：库存查询/到货通知/销售订单/销售出库/采购入库；
  - zhouhui：销售退货/收款单/付款单/发票管理/薪酬核算；
  - luodan：邮件中心/薪酬核算（BPM 待办因缺 `bpm:task:query` 隐藏）。
- 四角色逐入口点击验证：路由正确、无 toast、无 403。

### 2.4 长列表

- 登录日志 1115 条：浏览器列完整 UA 折行，行高约 280px、一屏 2 条。固定列宽 260 + `show-overflow-tooltip` 后行高 40px、一屏 10 条，表宽 1094 无横向溢出；筛选 127ms。
- 操作日志 281 条（筛选 154ms）、销售订单 36 条（筛选 104ms）；三表分页第 2 页均生效，无横向溢出。

## 三、冒烟运行报告

- 命令：`pnpm test:smoke`
- 配置：`playwright.config.ts`，系统 Chrome（`channel: 'chrome'`），`SMOKE_BASE_URL` 默认 `http://localhost:8081`。
- 规模：1 条 setup + 26 条 smoke。
- 最终连续运行：
  - 第 1 遍：**27 passed / 0 failed，1.3m**
  - 第 2 遍：**27 passed / 0 failed，1.4m**
  - 收尾第 3 遍：**27 passed / 0 failed，1.3m**
- 覆盖：
  - 五账号登录 + 每号 2–3 个存在菜单 / 3 个不存在菜单；
  - 16 个关键页面（原 15 + 对账差异）；
  - 侧栏三档宽度 + 发票搜索链；
  - 销售订单/采购订单打印预览；
  - 对账差异列表、批次筛选、空态、库存页入口。
- 无 flaky、无放宽断言、无删除用例。

## 四、对账差异页（阶段 7）

- 接口：`GET /erp/stock-recon/page`（`erp:stock:query`）；筛选契约仅 `batchNo/checkType/productId/warehouseId`，无日期维度。
- 页面：`/warehouse/query/stock-recon`（隐藏静态路由），产品库存工具栏「对账差异」进入；列表/筛选/分页/空态。
- 实测唯一记录与 DB 一致：batch `20261203012637781`、STOCK_COUNT、product 7217（涤纶短纤 1.5D×38mm）、warehouse 8010（原料仓）、台账 5283、计算 5282、差额 1、时间 2026-12-03 01:26:38。
- 批次精确/类型/产品/仓库筛选均正确；不存在批次空态正常。
- 因无确认/忽略接口，**未做处置按钮**，页面顶部明示只读；未伪造记录（表内仅后端原验证 1 条，无法抽 3 条）。

## 五、截图索引（`docs/assets/frontend-marathon-full/`）

| 类别 | 文件 |
| --- | --- |
| 视觉代表页 | `visual-workbench.png`、`visual-sale-order.png`、`visual-purchase-order.png`、`visual-stock.png`、`visual-workorder.png`、`visual-system-user.png`、`visual-ai-chat.png`、`visual-invoice.png` |
| 视觉修复 | `visual-bpm-after.png`、`sidebar-search-invoice.png`、`dark-workbench-simulated.png` |
| 交互 | `interaction-list-loading.png`、`interaction-list-empty.png`、`interaction-form-validation.png`、`interaction-knowledge-empty.png` |
| 工作台五账号 | `workbench-admin.png`、`workbench-zhangwei.png`、`workbench-wangfang.png`、`workbench-zhouhui.png`、`workbench-luodan.png` |
| 长列表 | `longlist-登录日志.png`、`longlist-登录日志-after.png`、`longlist-操作日志.png`、`longlist-销售订单.png` |
| 对账差异 | `recon-diff-list.png`、`recon-diff-empty.png` |

## 六、跳过与未完成清单

| 阶段 | 状态 | 原因 | 缺什么才算验收 | 建议后续 |
| --- | --- | --- | --- | --- |
| 6 AI 起草办单预填 | **未完成（跳过）** | `out/overnight-work/final-report-draftorder.md` 不存在；后端马拉松进度明确该批未交付 | 后端最终报告 + 起草/预填请求响应契约 + 可调用接口；前端再做预填、diff 标记、人工提交与非法草稿拦截 | 后端起草批交付后单独立项 |
| 8 AI 可观测简页 | **未完成（跳过）** | 无日聚合查询接口/报告；该批原口径为 SQL，不做页面 | 按日聚合接口（问答量/拒答率/平均耗时/token）与字段口径 | 后端先出接口，再补只读页与冒烟 |

## 七、遗留项（大项 / 需后端配合）

1. **深色模式**：产品层 `setIsDark()` 硬编码 `false`（03 §C7 全站锁浅色），暗色入口不可达，逐页暗色验收不适用。手动加 `.dark` 模拟显示卡片仍为浅色、文字不可读，属既有产品决策；需另立项做完整暗色令牌适配，本批未开启。
2. **48082 登录接口 500**：用户日常实例为旧 jar，`POST /system/auth/login` 与 `/system/captcha/get` 返回 500 空响应；本批用同 jar 临时 48083 完成五账号登录与冒烟。需后端重启/更新用户实例。
3. **`system/user/simple-list` 权限语义**：zhangwei 调用返回 500「系统异常」，语义上应为 403/200 空；前端已静默降级，但后端仍应修正异常口径。
4. **BPM 菜单与按钮权限不一致**：luodan 角色有「待办任务」页面菜单但无 `bpm:task:query`，进入页面 API 403。本批仅在家园快捷入口隐藏，未改 role_menu；需权限矩阵补按钮权限或收回菜单。
5. **对账处置接口未就绪**：确认/忽略需后端接口；阶段 7 只读。
6. **115 页清单存在同路径双实现**：采购入库/销售出库/其它出入库等 ERP+MES 双页面，巡检以实际路由清单为准，后续菜单治理可合并。

## 八、门禁与环境

| 检查 | 开工基线 | 收尾实测 | 改动文件新增 |
| --- | --- | --- | --- |
| `pnpm ts:check` | 21 error / 16 组 | 21 error / 16 组 | 0 |
| `pnpm lint:eslint:check` | 5 文件 / 6 error / 2 warning | 5 文件 / 6 error / 2 warning | 0 |
| `pnpm test:smoke` | — | 27 passed ×3 | 0 |

- 约束：未改后端代码；未改账号密码；未写租户 100；仅使用租户 1 五账号（admin/zhangwei/wangfang/zhouhui/luodan）。
- 临时实例：48083 同 jar（本报告生成后停止）；48082 未操作。
- 冒烟依赖：前端 8081 + 后端 48083（或等价可登录实例）；Playwright 使用系统 Chrome，未下载额外浏览器。
- 复现命令：
  - 后端 48083：`java -Xms512m -Xmx1024m -jar yudao-server/target/yudao-server.jar --spring.profiles.active=local --server.port=48083`
  - 前端 8081：`VITE_BASE_URL=http://localhost:48083 pnpm dev --mode env.local --port 8081`
  - 冒烟：`pnpm test:smoke`

## 九、提交清单

| 阶段 | 提交 |
| --- | --- |
| 0 基线 | `06e2234` |
| 1 视觉 | `279bd23`、`3d98e56`（截图补充） |
| 2 交互 | `a9f68b1` |
| 3 角色化 | `6914655` |
| 4 冒烟 | `2beeea4` |
| 5 长列表 | `d437c07` |
| 6 跳过记录 | `10b3b07` |
| 7 对账页 | `a0222c6` |
| 8 跳过记录 | `b114d2d` |
| 9 冒烟补强 | `ab0f9e7` |

本报告提交后推送 main；最终 HEAD 以交付回复为准。
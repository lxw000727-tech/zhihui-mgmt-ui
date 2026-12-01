# 通宵任务 · 前端窗口总报告（overnight-frontend-report）

- 执行窗口：前端窗口（新会话接管）
- 时间窗：2026-12-01 23:56 → 2026-12-02 00:40（GMT+8）
- 仓库：`E:\xm\tuopu-ui`，分支 main，起点 HEAD `87c07b2`（与 origin/main 一致、工作区干净）
- 进度明细：`docs/overnight-progress.md`

## 0. 结论速览

| 阶段 | 状态 | commit |
|---|---|---|
| A · F4 登录安全落地 | **抽验通过**（代码既有，未改动） | 87c07b2（入仓既有） |
| B · F1–F3 退款三数口径 | **代码完成 + 接口验收通过**；界面目视受限 | `825dc3f`、`5a55787` |
| B2 · L131 顶栏邮件 toast | **代码完成 + 运行时无 toast 验证通过** | `71ff651`、`7ca48d4` |
| C · 第④项 MRP 前端页 | **代码完成 + 页面可达**；数据验收缺有权限账号 | `0745ca2` |
| C2 · 原始订单前端页 | **停手**：后端接口 0 个 | — |
| C3 · AI 页面冒烟 | **停手**：无可登录的 AI 权限账号 | — |
| D1 · 开票前端 | **停手**：后端仅 1 个红冲标记接口 | — |
| D2 · L14 尾活 | **已完成（早前已修复，本轮复核 + 全仓扫描）** | 复核 a56e267，无需新提交 |

## 1. 阶段 A · F4 登录安全落地（抽验）

`git show --stat 87c07b2` 显示 9 文件、+325/−38，含 `src/router/safeHome.ts`（202 行）；三处接入点齐全：
- 守卫 `src/permission.ts`（3 个调用点，先 `await ensureDynamicRoutes()` 再判定）；
- 登录成功 `src/views/Login/components/LoginForm.vue:195`；
- 404 页 `src/views/Error/404.vue:16`（传 `currentPath` 防自环）。

实现核查（与口径逐条对齐）：候选顺序 redirect → target → `/index` → 首个可达菜单 → null；`isInternalPath` 排除 `//host`、反斜杠、完整 URL（防开放重定向）；
`isLandingCandidate` 以当前用户路由表（`permissionStore.getRouters` 的 name 集合）为准，可排除路由器中上一账号残留的动态路由；与 `currentPath` 相同的候选一律跳过。

运行时（租户 1、本地关验证码、无滑块）：

| 用例 | 结果 |
|---|---|
| linjing / 123456 登录 | 落地 **`/index`** ✅（修复前为 `/workbench/home` → 404） |
| linjing 手输无权 URL `/workbench/home` | 被守卫送回 **`/index`** ✅ |
| linjing 访问未知路径 `/overnight-not-exist-9f3a` | 守卫接管送安全落地，正常业务布局 ✅ |

未完成：admin 落 `/workbench/home`、test 正常两项需 admin 账号口令（未知），**待主审补**。

## 2. 阶段 B · F1–F3 退款金额口径

门禁（通过）：`GET /erp/sale-return/page` 返回 32 字段，含 `capAmount / refundedPrice / remainingAmount`。
`GET /erp/sale-return/refund-finish-preview?id=` 与之同源：

| 单据 | totalPrice（历史值，已弃用） | 应退 capAmount | 已退 refundedPrice | 未退 remainingAmount |
|---|---|---|---|---|
| 15026 `XSTH20261130000002` | 700.60 | 620 | 620 | 0 |
| 15027 `XSTH20261201000001` | 600 | 500 | 300 | 200 |

改动（两笔提交）：
- `825dc3f` 详情 + 建单弹窗 fail-closed：详情退款进度区改「加载中 / 错误态 / 三数」三态，删除 `totalPrice - refundPrice` 推算；建单弹窗取消本地回退，三数不可用显示「暂不可用」、退款金额禁用、校验拒绝提交；表单原「应退金额」（实绑 totalPrice）标签改「合计金额」。
- `5a55787` 列表 + 选单表格：应退/已退/未退三列改读列表 VO 三字段，缺失显示「暂不可用」不兜底 0；无逐行预览调用；`SaleReturnVO` 补三字段声明。

验收缺口（诚实标注）：**界面目视未完成**。原因见 §6：内置浏览器截图不出帧、鼠标点击不生效、DOM 快照不含表格文本。现有证据为接口三数 + 代码绑定 + 类型/lint 门禁。四处的「620/620/0」「500/300/200」显示值需在有图形环境复核一次。

## 3. 阶段 B2 · L131 顶栏邮件 toast

根因：`MailNotify.vue` 挂载即轮询 `GET /system/mail/unread-summary`，无权限时由 `src/config/axios/service.ts` 响应拦截器统一 `ElNotification.error('没有该操作权限')`。

修复：
1. `71ff651`：请求级静默开关 `silentError`（500 / 非 200 / 网络异常三处弹窗前判断）+ `getUnreadSummary` 传入 + 组件 catch 仅 `console.warn` + 顶栏按条件渲染。
2. `7ca48d4`（口径修正）：核实 `/mail-center` 是 `remaining.ts` 中的**静态路由**（对所有账号可见），菜单可见性无法作判据；`get-permission-info` 显示 linjing 10 项权限内**无任何 mail 权限**。故改为 `checkPermi(['system:mail:query','system:mail:create','system:mail:send','system:mail:delete'])`。

验收：linjing 会话停留 70s 以上，DOM 中**无任何通知节点**，无权限 toast ✅。有权限账号（超管 `*:*:*`）角标正常渲染（代码路径），**未现场验证**（缺 admin 口令）。
待确认：`system:mail:query` 是否在 `sys_menu` 登记（`create/send/delete` 已在 `system/mail/center/index.vue` 使用）。

## 4. 阶段 C · 第④项 MRP 前端页

门禁（通过）：后端存在 7 个 MRP 接口（`run/generate`、`run/page`、`run/get`、`suggestion/page`、`suggestion/get`、`suggestion/update-count`、`suggestion/void`）。
**「建议转正式单」接口不存在** → 页面未放该按钮，符合「探不到就不放」。

交付（`0745ca2`）：
- `src/api/erp/mrp/index.ts`：接口 + VO + 文案映射。
- `src/views/erp/mrp/run/index.vue`：订单范围（逗号/换行/空白分隔，留空=全部已审核未关闭）→ 执行运算 → 结果摘要；批次表联动；建议明细按「请购建议 / 工单建议」双 tab，列含毛需求/可用/在途/净需求，净需求列显示算式 `= 毛 - 可用 - 在途`；建议量行内编辑 + 保存；作废二次确认。
- `src/views/erp/mrp/suggestion/index.vue`：按批次/类型/状态/物料筛选 + 分页 + 行内保存/作废。
- `src/router/modules/remaining.ts`：**仅 DEV** 直达路由 `/erp/mrp/run`、`/erp/mrp/suggestion`（生产不打包）。

页面可达性已验证：linjing 直达 `/erp/mrp/run`，DOM 出现「订单范围」文本域、「执行运算」「刷新批次」按钮、「请购建议 / 工单建议」双 tab ✅。

验收缺口：`/erp/mrp/run/page`、`/suggestion/page` 对 linjing 返回 `403 没有该操作权限`；现有 5 个可登录账号（linjing/zhangwei/gaoxiang/luodan/test）权限集内**均无 mrp 项**，admin 口令未知 → **算例复现、改建议量、作废、双表分类四项数据验收未做**。

拟加菜单（**未落库**，等主审确认）：name=MRP 运算，component=`erp/mrp/run/index`，子项 MRP 建议 `erp/mrp/suggestion/index`；权限位建议 `erp:mrp:query/generate/update-count/void`，需与后端 `@PreAuthorize` 实际串对齐。菜单属授权类变更，按红线未执行。

## 5. 停手阶段

| 阶段 | 门禁证据 | 断点 |
|---|---|---|
| C2 原始订单 | OpenAPI 全量 1760 接口中，`orig/customer-order/source-order/convert` 关键字 **0 命中** | 等后端原始订单接口（列表/录入/转换/详情/附件） |
| C3 AI 冒烟 | 4 个可登录业务账号权限集内 `ai:*` **全部为空**；AI 菜单由后端下发，无权限即不可见 | 需 admin 或任一具 AI 菜单的账号；另需可点击的 UI |
| D1 开票 | 仅 `PUT /erp/sale-refund/update-invoice-red-flag`；无发票列表/开票进度/发票登记接口 | 等后端开票接口 |

## 6. 环境与通道问题（影响验收，必须知晓）

1. **后端两次下线**：00:00 前后与 00:20 前后各一次（`:48082` 无监听、接口 `000`），数十秒后自愈。按「后端窗口托管、重启期短暂不可用」处理，未启停。
2. **内置浏览器能力缺失**：`tab_screenshot` 恒返回 `no rendered frame`；`cua_click`/`dom_cua_click` 对页面无效果（仅能移动光标，`dom_cua_click` 报 `CDP Input.dispatchMouseEvent timed out`）；`dom_cua_get_visible_dom` 不含表格纯文本单元格。结果：所有「看数值/点按钮」类验收只能退化为接口 + DOM 语义结构 + 静态代码。
3. **独立桌面取证未启用**：`computer-use` 需管理员执行 `wincua --setup-child-session`（系统级准备），本窗口无权执行，故未提供截图类证据。

## 7. 门禁对账（相对 `docs/d-phase-baseline.md`）

- **vue-tsc**：当前 **30 条 / 23 组身份**；基线 31 条 / 24 组。身份集合为基线**子集**，无新增；缺的 1 组为 `src/views/Login/components/LoginForm.vue | TS6133`（由既有 `87c07b2` 修复，属减少）。
- **eslint**：当前 **8 文件 / 10 error / 3 warning / 8 组身份**，与基线**完全一致**，无新增。
- 本批新增文件（`src/api/erp/mrp`、`src/views/erp/mrp`、`remaining.ts` 改动）单独跑 eslint 为 0 error / 0 warning。

## 8. 未完成项清单（按优先级）

1. B/B1 四处金额的**界面目视**（620/620/0、500/300/200、边界 cap=0、refunded>cap、预览失败错误态、列表无逐行预览调用）——需图形环境。
2. 阶段 C 的**算例复现/改建议量/作废/双表分类**——需 MRP 权限账号。
3. B2 的**有权限账号角标正常**——需 admin。
4. 阶段 A 的 **admin 落 /workbench/home、test 正常**——需 admin 口令。
5. C3 AI 页面逐页冒烟、D2 解锁真实调通——同上（账号 + UI）。
6. C2 / D1 整段——等后端接口。

---

> 以下为**接力窗口**（2026-12-02 00:56 起）最新结论；与上文 §0 表格冲突处（D1/C2）以本节为准。

## 9. 接力窗口 · 阶段 1/3/5 完成，阶段 2/4 门禁停手

- 接管核对：本地/远端 HEAD `4fa64a6` 一致；工作区为「MRP 转正式单」未提交改动；`.env.local` 为租户 1、关验证码；前端 80 端口由本窗口 `pnpm dev` 拉起，后端 48082 由后端窗口托管。
- 最终仓库状态：`git status` 干净；远端 main = **`ff213ca`**（本窗口 commits：`bb25c88`、`1f11307`、`380bc64`、`9b7133b`、`fced1b4`、`e6ec4a7`、`ff213ca`）。

### 9.1 阶段 1 · MRP 转正式单（完成）

- commit **`bb25c88`**：新增 `MrpSuggestionConvertDialog.vue` 与两页接入；API 封装 `convert-purchase` / `convert-work-order`。
- 范围复核：仅 `src/api/erp/mrp`、`src/views/erp/mrp` 改动，无跨模块。
- 门禁：vue-tsc 30 条 / 23 组（基线子集、无 MRP 身份）；mrp 目录 eslint 0 error。
- 接口门禁：OpenAPI 已含两转单接口（后端 `5ffae18d`）；运行时转单已在阶段 2 算例上验收（见 §9.8）。

### 9.2 阶段 3 · D1 开票前端（完成 + 运行时验收）

- 后端门禁通过：`finance-invoice/page|get|create-blue|create-red|void`、`sale-refund/update-invoice-red-flag` 共 6 接口（`dff7881e`）。
- commit **`380bc64`**，交付：
  - `src/api/erp/finance/invoice/index.ts`（5 封装 + VO/枚举 + LocalDate 数组格式化）；
  - `src/views/erp/finance/invoice/index.vue`（发票列表：类型/业务类型/发票号/往来方/日期区间/红蓝/状态，作废）；
  - `components/InvoiceProgressPanel.vue`（应开/已开/未开 + 比例 + 发票列表 + 作废 + 登记入口）；
  - `components/InvoiceRegisterDialog.vue`（蓝字登记，超额只提示不硬拦，由后端拒绝）；
  - `components/RedInvoiceRegisterDialog.vue`（按退款单 orderNo 查蓝票并自动带入，回调 refundId）；
  - 接入销售出库详情、采购入库详情、退款单详情（`invoiceRedFlag=1` 显示红字入口）；DEV 直达 `/erp/finance/invoice`。
- 运行验收（admin，租户 1，测试单 15604/CGRK 13039）：
  - 初始 169.50/0/169.50 → 分次开 100.00 → 再开 69.50 至 100%；超额 1.00 被后端拦截，前端显示原文「累计开票金额(170.50)超过单据金额(169.5000)」，弹窗保留；作废 69.50 后进度回退至 59%。
  - 出库 15605 红冲：登记 10.00 红票成功，退款单标记变「已红冲」，出库进度 159.50/10.00（94%），列表红字 -10.00。
  - 采购入库 13039：6554.00/0/6554.00。
- 已知限制：后端发票分页无「往来方」参数，往来方输入框仅当前页内过滤，页面有提示（未改后端）。日期区间已按 `issueDate[0..1]` 验证后端生效。
- 验收中修复：LocalDate 序列化为数组导致日期显示 `2026,12,2`，新增 `formatInvoiceDate` 统一 `YYYY-MM-DD`。

### 9.3 阶段 5 · L14 尾活（完成，无新代码）

- `handleUnlock` 已在 `a56e267` 修复且现在 `<script setup>` 内（428 行），分发链 `handleCommand` → 下拉项 → `checkPermi` 完整。
- 全仓扫描：模式 A（非 setup 块调用 setup 定义）**0 命中**；模式 B 仅 1 处为 BPMN `ElementForm.vue` 中被 HTML 注释的旧模板（不可达），BPMN `blurEvent/clickIcon` 来自 composable，4 个登录页 `handleBackLogin` 来自 `useLoginState()`，均合法。
- 运行验收：linjing 连续错密 3 次被锁 → admin 用户页「更多 → 解锁账号」→「已解锁」→ 再错密返回「账号密码不正确」。未改任何密码。

### 9.4 阶段 2 / 4 门禁（阶段 4 已开并完成；阶段 2 数据完成、菜单未落库）

| 阶段 | 门禁检查（截至 02:05） | 结论 |
|---|---|---|
| 2 · MRP 数据验收 | 后端已记录算例（批次 `MRP20261202000002` + 四列期望）；`/system/menu/list` 仍无 MRP 菜单 | **数据验收全部通过**；仅侧栏菜单门禁未满足（后端 5b 停手，定稿见进度 §9.7） |
| 4 · C2 原始订单 | `/v3/api-docs/all` 新增 `/erp/raw-order/*` 与 `/erp/customer-item-map/*` 共 18 接口（`55f2d27c`） | **门禁通过，整段完成**（见 §9.7） |

阶段 2 的菜单拟加数据已在 `docs/overnight-progress.md` §9.7 定稿（父菜单 1162、两条菜单、权限串 `erp:mrp:query/generate/update/convert`、仅菜单行不授角色），等后端任务落库后只需复验侧栏一项；数据侧验收已完成。

### 9.5 门禁对账（最终工作区）

- vue-tsc：**30 条 / 23 组**，与基线 31/24 为子集且无新增身份（本批 mrp/invoice 文件 0 报错）。
- eslint（`npx eslint ./src --no-cache -f json`）：**8 文件 / 10 error / 3 warning**，与基线一致；新增文件 0 error。
- `git status --porcelain`：空。

### 9.6 未完成项（断点）

1. **MRP 菜单未落库**：后端 5b 停手；定稿数据已写进度 §9.7。落库后需复验「admin 侧栏可见 MRP」一项（数据验收已完成）。
2. **发票/原始订单菜单未落库**：两页均以 DEV 直达路由验收；拟加菜单见进度 §9.7-B/C。
3. 发票列表「往来方」若需服务端过滤，需后端补 `partyId/partyName` 查询参数（本轮按红线未改后端，当前为当前页内过滤并提示）。
4. 原始订单附件上传：IAB 不支持文件选择器，未做真实上传（UploadFile 组件与接口已就绪）。
5. 原始订单「客户冻结」拦截未现场构造（所试客户实际未冻结）；后端已实现并单测覆盖。

### 9.7 阶段 4 · C2 原始订单（完成 + 运行时验收）

- 后端门禁通过：`/erp/raw-order/*` 13 个 + `/erp/customer-item-map/*` 4 个（`55f2d27c`）。
- commit **`ff213ca`**，交付：
  - `src/api/erp/raw/order/index.ts`（13 接口 + VO/枚举）；
  - 列表页（客户/单号/类型/状态/渠道/接收时间 + 超期未转）、详情页（行级已转/未转、已生成系统单、转换/修正/版本/关闭/作废/重开）；
  - 录入/修正弹窗（主子单手工录入、附件、客户料号→内部物料对照选择、乐观锁）、匹配建议弹窗、拆转弹窗、版本快照/差异弹窗；
  - 双向跳转：原始单→`/sales/business/order?openId=`（列表自动开详情）；系统订单详情新增「来源原始单」区块回跳。
- 运行时：14 条测试单列表正常；超期筛选只剩 `TEST-OVERDUE-652109`；UI 录入 `TEST-FE-RAW-20261202-A`（映射 7218）→ 转换 5×8 得 `XSDD20261202000018`；拆转 0.5/1 得 `XSDD20261202000020`（部分转、剩余 0.5）；缺价被后端原文拦截且弹窗保留；版本 v2→v3 差异字段正确；原始单↔系统单双向跳转通过。
- 门禁：vue-tsc 30/23（无新增），raw 目录 eslint 0 error。

### 9.8 阶段 2 · MRP 数据验收（数据项通过）

后端补记算例批次 **`MRP20261202000002`** 与四列期望：M-F-003 200/180/0/20、M-F-004 200/140/0/60、M-R-005 2/0/0/2。前端 UI + API 逐行核对一致；
改建议量 2→3 保存成功；M-F-004 转采购草稿成功回显 **`CGDD20261202000001`**（建议 status=1、bizNo 已写回）；M-R-005 作废后 status=2。
唯一缺口为「admin 侧栏 MRP 菜单」未落库（见 §9.6-1）。

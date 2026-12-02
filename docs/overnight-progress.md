# 通宵任务 · 前端窗口进度（overnight-progress）

> 记录纪律：每阶段开始 / 完成 / commit / 验收结论随手记。总报告见 `docs/overnight-frontend-report.md`。
> 红线：不改后端接口与业务逻辑；不写租户 100 数据；菜单/授权类变更不做、先记进度等主审；vue-tsc / eslint 与 `docs/d-phase-baseline.md` 逐项同身份比对、不得新增。

## 0. 环境接管（2026-12-01 23:56 起）

| 项 | 核验方式 | 结果 |
|---|---|---|
| 仓库 / 分支 | `git remote -v`、`git rev-parse --abbrev-ref HEAD` | `E:\xm\tuopu-ui`，main，origin `lxw000727-tech/tuopu-ui` |
| HEAD 一致性 | `git fetch origin main` + `git rev-list --left-right --count HEAD...origin/main` | 本地 `87c07b2` = 远端 `87c07b2`，ahead/behind `0 0` |
| 工作区 | `git status --porcelain` | 干净 |
| dev 服务 | netstat :80 + `curl http://localhost/` | 首次核验**未监听**，经主审授权于 23:58 由本窗口在 `E:\xm\tuopu-ui` 执行 `pnpm dev` 拉起；PID 28404（node vite --mode env.local），`:80` LISTENING，首页 HTTP 200，标题「拓普管理系统」 |
| 后端 | netstat :48082 + `curl /admin-api/system/tenant/get-id-by-name` | 首次核验未监听（Redis 6379 亦未监听）；约 00:00 由后端窗口拉起，PID 39620，HTTP 200，Redis 6379 LISTENING |
| `.env.local` | `cat .env.local` | 符合终态：`VITE_APP_TENANT_ID=1`、`VITE_APP_CAPTCHA_ENABLE=false`、`VITE_BASE_URL=http://localhost:48082`、`VITE_PORT` 取 `.env` 的 80 |
| 启动脚本 | `package.json` scripts | 使用 `pnpm dev`（`vite --mode env.local`）；**未**使用 `start-frontend.bat` |

说明：本窗口未启停后端；后端首次探活失败按「后端重启期间短暂不可用」处理，重试后 200。

## 1. 阶段台账

| 阶段 | 状态 | commit | 备注 |
|---|---|---|---|
| A · F4 登录安全落地 | **抽验通过** | 87c07b2（既有，未改动） | 见 §2；admin/test 两项待补 |
| B · F1–F3 退款金额口径 | **代码完成 + 接口验收通过** | `825dc3f`、`5a55787` | 见 §4/§5；界面目视受限（§5.1） |
| B2 · L131 MailNotify | **代码完成 + 无 toast 验证通过** | `71ff651`、`7ca48d4` | 见 §3 |
| C · MRP 前端页 | **代码完成 + 页面可达** | `0745ca2` | 门禁通过（7 接口）；数据验收缺权限账号 |
| C2 · 原始订单前端页 | **停手（等后端）** | — | 后端 0 接口 |
| C3 · AI 页面冒烟 | **停手（无权限账号）** | — | 见 §5 表 |
| D1 · 开票前端 | **停手（等后端）** | — | 仅 1 个红冲标记接口 |
| D2 · L14 尾活 | **完成（复核 + 全仓扫描）** | 既有 a56e267 | 见 §8 |

**门禁终态**：vue-tsc 30 条 / 23 组身份（基线 31 / 24，子集无新增）；eslint 8 文件 / 10 error / 3 warning / 8 组（与基线一致）。

## 2. 阶段 A 抽验（L124 / 87c07b2）

代码层（`git show --stat 87c07b2` + 搜索）：`src/router/safeHome.ts` 已落地，三处接入点齐全——
`src/permission.ts`（守卫 3 个调用点，含 `ensureDynamicRoutes` 先 await 路由初始化）、
`src/views/Login/components/LoginForm.vue:195`（登录成功跳转）、`src/views/Error/404.vue:16`（返回首页，`currentPath` 传入防自环）。
实现要点核对：候选顺序 redirect → target → `/index` → 首个可达菜单 → null；`isInternalPath` 排除 `//host`、反斜杠、完整 URL（防开放重定向）；
`isLandingCandidate` 以**当前用户路由表**为准（排除路由器里上一账号残留的动态路由）；`getSafeHomePath` 跳过与 `currentPath` 相同的候选。

运行时抽验（浏览器，租户 1，本地关验证码、无滑块）：

| 用例 | 操作 | 结果 |
|---|---|---|
| linjing 登录落地 | linjing / 123456 登录 | 落地 **`http://localhost/index`** ✅（此前为 `/workbench/home` → 404） |
| 业务账号手输无权 URL | linjing 会话直达 `http://localhost/workbench/home` | 被守卫重定向回 **`/index`** ✅，未出现 404、未自环 |
| 未知路径 | linjing 会话访问 `/overnight-not-exist-9f3a` | 守卫接管并送安全落地，页面为正常业务布局（侧栏含 首页/邮件中心/销售退货/财务），未停在 404 ✅ |

待补（同批后续阶段顺带完成，因需切换账号）：admin 落 `/workbench/home`、test 正常、zhangwei/gaoxiang 落地。
说明：抽验在含 B2 未提交改动的**工作区**上执行；B2 不涉及路由与落地逻辑，不影响本阶段结论。

## 3. 阶段 B2（L131 顶栏邮件 toast）· 代码实现

主审确认口径：①「无 mail 权限不渲染」按**菜单可见性**判定（路由表是否含 `/mail-center`）；②「请求失败静默」用**请求级静默开关**。

根因（已定位）：`MailNotify.vue` 挂载即调用 `GET /system/mail/unread-summary` 且每 60s 轮询；无权限时后端返回非 200，
由 `src/config/axios/service.ts` 响应拦截器统一 `ElNotification.error(msg)` 弹出「没有该操作权限」——组件自身 catch 拦不住。

改动清单（4 文件，纯前端）：

1. `src/config/axios/service.ts`
   - 新增 `isSilentErrorRequest(config)`（`config.silentError === true`）。
   - code 500 分支、非 0/200 分支、网络异常分支三处弹窗前加该判断，命中则只 `reject` 不提示。
   - 首版把参数声明为 `{ silentError?: boolean }`，触发 TS2559×2（新身份），已改为 `unknown` + 断言，复跑无该身份。
2. `src/api/system/mail/index.ts`：`getUnreadSummary` 传 `silentError: true`。
3. `src/components/MailNotify/MailNotify.vue`：去掉 `useMessage` 与 `message.error('邮件加载失败')`，catch 仅 `console.warn`（彻底静默）。
4. `src/layout/components/ToolHeader.vue`：新增 `hasMailMenu`（递归查找 `permissionStore.getRouters` 是否含 `ROUTE_PATH.MAIL_CENTER`），渲染改为 `{hasMailMenu.value ? <MailNotify/> : undefined}`。

门禁（改动后，未新增身份）：
- vue-tsc：30 条 / **23 组身份**，相对基线 31 条 / 24 组为**子集且减少**（缺的 1 组是 `LoginForm.vue|TS6133`，由既有 87c07b2 修复）。
- eslint：8 文件 / 10 error / 3 warning / **8 组身份**，与基线完全一致。
- commit `71ff651`。

### 3.1 运行时验收 + 一处口径修正（commit `7ca48d4`）

运行时（linjing 会话，落地 `/index` 后停留 70 秒以上）：DOM 中**无任何 `el-notification` 节点**，未出现权限提示 ✅。

但验收中查证到一条与前设冲突的事实：`/mail-center` 在 `src/router/modules/remaining.ts` 中是**静态路由**，对所有账号可见（linjing 侧栏也确实显示「邮件中心」），
因此「菜单可见性」不构成权限判据；同时 `get-permission-info` 显示 linjing 权限集 10 项内**无任何 mail 权限**。
按规格字面「无 system/mail 相关权限的账号不渲染该组件」，改为权限串判定：
`checkPermi(['system:mail:query','system:mail:create','system:mail:send','system:mail:delete'])`（任一命中，超管 `*:*:*` 放行），并移除 `usePermissionStore`/`ROUTE_PATH` 引入。
代价：需要 `system:mail:*` 权限串在 `sys_menu` 中确实存在（`system:mail:create/send/delete` 在 `src/views/system/mail/center/index.vue` 已被使用），`system:mail:query` 为按命名推测项，**待主审确认后端是否登记**；若未登记不影响无权限账号隐藏，只影响「仅授 query 权限」的账号。

## 4. 阶段 B 门禁（通过）

门禁调用：`GET /admin-api/erp/sale-return/page?pageNo=1&pageSize=5`（linjing token，`tenant-id: 1`）→ HTTP 200，列表 VO **32 字段**，三字段齐备：

| 单据 | totalPrice（历史值） | capAmount 应退 | refundedPrice 已退 | remainingAmount 未退 |
|---|---|---|---|---|
| 15027 `XSTH20261201000001` | 600 | 500 | 300 | 200 |
| 15026 `XSTH20261130000002` | 700.6 | 620 | 620 | 0 |

`GET /erp/sale-return/refund-finish-preview?id=` 返回同源三数：15026 → 620/620/0（remainingAmount 序列化为 `0E-8`）；15027 → 500/300/200 ✅。

## 5. 阶段 B 代码实现（待提交）

B1（详情 + 建单弹窗 fail-closed）：
- `src/views/erp/sale/return/SaleReturnForm.vue`：新增 `refundPreview/refundPreviewLoading/refundPreviewError` 与 `loadRefundPreview()`，`open()` 打开详情即按 id 取 preview；退款进度区改为「加载中 / 错误态 / 三数」三态，**删除 totalPrice 推算的 remainingRefund**；「确认退款完成」按钮在 preview 不可用或加载中时禁用；表单里原「应退金额」（实绑定 totalPrice）标签改为「合计金额」。
- `src/views/erp/sale/refund/SaleRefundForm.vue`：`capAmount/refundedAmount/remainingAmount` 改为**只认 preview**（去掉「合计-已退」本地回退），新增 `previewUnavailable`；三数展示为「暂不可用」、退款金额输入框禁用、校验新增「三数不可用则拒绝提交」、默认退款金额在不可用时不预填；表单顶部加错误态 `el-alert`。

B2/B3（列表 + 选单表格）：
- `src/api/erp/sale/return/index.ts`：VO 补 `capAmount/refundedPrice/remainingAmount`（可选）。
- `src/views/erp/sale/return/index.vue`：应退/已退/未退三列改读 VO 三字段，缺失显示「暂不可用」；移除 `erpPriceTableColumnFormatter` 引入；新增 `isAmountUnavailable()`。
- `src/views/erp/sale/refund/components/SaleReturnRefundPicker.vue`：同口径改造三列。
- 全链路**无逐行预览调用**（列表与选单表格只用列表 VO）。

门禁：vue-tsc 30 条 / 23 组身份（⊂ 基线），eslint 同基线 8 组（详见 §7 汇总）。

### 5.1 运行时取证通道受限（阻塞项，待主审决策）

本窗口的内置浏览器（IAB）在租户 1 会话中出现三项能力缺失：
1. `tab_screenshot` 持续返回 `no rendered frame`（页面已渲染但合成器不出帧）；
2. 鼠标类操作（`cua_click` / `dom_cua_click`）对页面无效果：可移动光标，但不触发点击（登录页「登录」按钮只能靠 Enter 提交；`dom_cua_click` 直接 `CDP Input.dispatchMouseEvent timed out`）；
3. `dom_cua_get_visible_dom` 只回语义节点（menu/button/input），**不含表格纯文本单元格**，无法读出「620.00」这类数值。

因此 B1/B2 的**界面目视验收未能完成**，现有证据为：接口三数（§4）+ 代码绑定（§5）+ 类型/lint 门禁。

## 6. 门禁探活结果（OpenAPI 全量 1760 接口，`/v3/api-docs/all`）

| 阶段 | 门禁项 | 探活结果 | 处置 |
|---|---|---|---|
| C · MRP | `/erp/mrp/**` | **存在 7 个接口**：`run/generate`、`run/page`、`run/get`、`suggestion/page`、`suggestion/get`、`suggestion/update-count`、`suggestion/void` | **通过**，已开发 |
| C · 转正式单 | 建议转单接口 | **不存在**（无 convert/transform 类接口） | 页面**不放**「转正式单」按钮，报告中注明 |
| C2 · 原始订单 | `orig/customer-order/source-order/convert` 关键字 | **0 个接口** | **门禁不通过 → 停手**，等后端 |
| D1 · 开票 | `invoice/billing/vat/tax` 关键字 | 仅 `PUT /erp/sale-refund/update-invoice-red-flag` 1 个；**无发票管理列表、无开票进度、无发票登记** | **门禁不通过 → 停手**，等后端 |

权限侧：linjing token 调 `GET /erp/mrp/run/page`、`/suggestion/page` 均返回 `403 没有该操作权限`，说明 MRP 需专门权限位；
linjing 权限集内无 mrp 项。运行时验收需有 MRP 权限的账号（admin 密码未知，需主审提供）。

## 7. 阶段 C 代码实现（MRP 前端页）

新增文件：
- `src/api/erp/mrp/index.ts`：7 个接口封装 + 三个 VO（Run / Suggestion / Generate）+ 状态与类型文案映射。
- `src/views/erp/mrp/run/index.vue`：运算页。订单范围（逗号/换行/空白分隔，留空=全部已审核未关闭）+ 备注 → 执行运算 → 结果摘要；下方批次表（当前行选中即联动）；建议明细按 `el-tabs` 分「请购建议 / 工单建议」两表，列含 **毛需求 / 可用 / 在途 / 净需求**，净需求列直接展示算式 `= 毛 - 可用 - 在途`；建议量行内可编辑 + 保存；作废带二次确认。
- `src/views/erp/mrp/suggestion/index.vue`：建议列表页，支持按 **运算批次 / 建议类型 / 状态 / 物料编码** 筛选 + 分页，行内保存建议量、作废。
- `src/router/modules/remaining.ts`：新增 **仅 DEV** 的直达路由 `/erp/mrp/run`、`/erp/mrp/suggestion`（`import.meta.env.DEV` 包裹，生产构建不含；与既有「组件演示（DEV）」同款做法）。

### 7.1 拟加菜单（未落库，等主审确认）

按规格「菜单挂载走后端菜单配置的既有方式」，建议的菜单数据（**尚未写库**）：

| 字段 | 值 |
|---|---|
| name | MRP 运算 |
| parentId | 建议挂 生产制造/计划 或 销售管理 下（待主审定） |
| path | `mrp-run`（父级拼接后直达 `/erp/mrp/run`） |
| component | `erp/mrp/run/index` |
| 子菜单 | MRP 建议：path `mrp-suggestion`，component `erp/mrp/suggestion/index` |
| 权限标识 | `erp:mrp:query`（查询）、`erp:mrp:generate`（运算）、`erp:mrp:update-count`（改建议量）、`erp:mrp:void`（作废）——需与后端 `@PreAuthorize` 实际串对齐后确认 |

菜单行落库属授权类变更，按红线**未执行**。

## 8. 阶段 D2 · L14

- 现状核查：`src/views/system/user/index.vue` 的 `handleUnlock` 已在既有 commit `a56e267`「fix(A): 用户页解锁函数移入 script setup」中修复——当前定义位于 `<script setup>` 内（第 428 行）、由 `handleCommand` 分发（第 363-365 行）、下拉项 `command="handleUnlock"` 且由 `checkPermi(['system:user:unlock'])` 控制显隐，**路径可达**（运行时点击待验）。
- 同类模式扫描（`E:\xm\tmp\scan-l14.cjs`，遍历 1847 个 .vue）：
  - 模式 A「非 setup 块调用 setup 内定义的函数/常量」：**0 命中** → 全仓无同型不可达调用。
  - 模式 B「模板事件处理器在文件内无声明」：21 处命中，抽查 4 处 `handleBackLogin` 全部来自 `useLoginState()` 组合式函数解构（`ForgetPasswordForm/MobileForm/QrCodeForm/RegisterForm`）；其余为 BPMN 节点组件由 props/emit 提供的 `blurEvent/clickIcon` 等，**均属合法来源，不需修改**。
- 遗留：解锁入口的**真实接口调通**（租户 1 内操作）需 admin 权限账号 + 可点击的 UI，当前两项均受阻，见 §5.1 与 §9。




## 9. 接力窗口（2026-12-02 00:5x 起）

### 9.1 阶段 1 · 提交 MRP 转正式单

- 接管核对：`git fetch` 后本地 HEAD `4fa64a6` = 远端，工作区 3 个已跟踪改动 + 1 个新组件，与 §0 断点一致。
- 改动范围复核：`src/api/erp/mrp/index.ts`（新增 convert-purchase / convert-work-order 两个封装与 4 个 VO）、
  `src/views/erp/mrp/run/index.vue` / `suggestion/index.vue`（操作列加「转正式单」+ 引入弹窗）、
  新组件 `src/views/erp/mrp/components/MrpSuggestionConvertDialog.vue`。**无 mrp 目录外改动**。
- 组件复核：请购分支必填供应商、可选结算账户/备注；工单分支从 `sourceOrderNos` 逐个查销售订单得 id 供选择，无来源单时给 warning 提示；
  成功后回显单号（采购 orderNo / 工单 bizNo）并 emit success 刷新列表。依赖接口 `getSupplierSimpleList` / `getAccountSimpleList` / `getSaleOrderPage` 均存在。
- 门禁：`pnpm ts:check` → **30 条 / 23 组**身份，与基线 31/24 为子集且无 MRP 相关身份；`eslint src/views/erp/mrp src/api/erp/mrp` → **0 error**。
- commit：`bb25c88` feat(erp): MRP 建议转正式单（请购转采购草稿 / 工单转生产工单）
- 说明：仓库现有 API 封装依赖后端 `POST /erp/mrp/suggestion/convert-purchase|convert-work-order`，运行时转单验收并入阶段 2。

### 9.2 阶段 3 · D1 开票前端（门禁通过：6 接口已就绪）

探活（`/v3/api-docs/all`）：`finance-invoice/page|get|create-blue|create-red|void` + `sale-refund/update-invoice-red-flag` 均存在，
后端 commit `dff7881e`（HEAD `f7d51e0c`）已落地。

新增/改动：
- 新增 `src/api/erp/finance/invoice/index.ts`：分页/详情/蓝字/红字/作废 5 个封装；VO、类型/业务类型/状态枚举；`formatInvoiceDate`（后端 LocalDate 序列化为 `[y,m,d]`，统一显示 `YYYY-MM-DD`）。
- 新增 `src/views/erp/finance/invoice/index.vue`：发票管理列表页（类型/业务类型/发票号/往来方/开票日期区间/红蓝/状态筛选；作废）。
  **限制**：后端分页接口无往来方参数，往来方输入框仅对当前页做前端过滤，页面有明确提示（未改后端接口）。
- 新增 `components/InvoiceProgressPanel.vue`：单据开票进度区块（应开=单据价税合计；已开=正常状态发票价税合计之和，红字为负；未开=应开−已开；含发票列表/作废/登记入口）。
- 新增 `components/InvoiceRegisterDialog.vue`：蓝字登记（类型由业务类型推导、金额=不含税+税额、可开余额提示、超额不在前端硬拦、由后端拒绝并展示原文）。
- 新增 `components/RedInvoiceRegisterDialog.vue`：红字登记（先按退款单 orderNo 查出库单对应蓝字票，找不到再按客户兜底；带入 refundId）。
- 接入：`SaleOutForm.vue`（detail 时 bizType=1）、`PurchaseInForm.vue`（detail 时 bizType=2）加进度区块；
  `SaleRefundDetail.vue` 在 `invoiceRedFlag=1` 时显示「登记红字发票」。
- 路由：`remaining.ts` 增 DEV 直达 `/erp/finance/invoice`。

运行时验收（admin 会话，租户 1；测试单 XSCK20261202000002 / 15604，备注 TEST-OVERNIGHT）：

| 用例 | 操作 | 结果 |
|---|---|---|
| 初始进度 | 出库单 15604 详情 | 应开 169.50 / 已开 0.00 / 未开 169.50 / 0% ✅ |
| 分次开票 | 登记蓝字 100.00（INV-FE-100-…） | 进度 100.00 / 69.50 / 59% ✅ |
| 开满 | 再登记 69.50（INV-FE-0695-…） | 进度 169.50 / 0.00 / 100% ✅ |
| 超额拦截 | 再登记 1.00 | 后端拒绝并弹出原文「累计开票金额(170.50)超过单据金额(169.5000)，不允许超额开票」，弹窗保留 ✅ |
| 作废回退 | 作废 69.50 发票 | 进度回退 100.00 / 69.50 / 59%；该票状态已作废 ✅ |
| 红字登记 | 退款单 TKD20261202000002（先置待红冲） | 详情出现「登记红字发票」；原蓝字票自动带入 INV-OVERNIGHT-…（169.50）；登记 10.00 红票成功，退款单红冲标记变「已红冲」、入口消失 ✅ |
| 红字入账 | 查 15605 发票 | 新增红字 -10.00，列表现 -10.00/红字/退款单号 TKD20261202000002 ✅ |
| 采购入库 | CGRK20261130000002 详情 | 应开 6554.00 / 已开 0.00 / 未开 6554.00 / 0% ✅ |

门禁：vue-tsc 30 条 / 23 组（与基线同身份，无新增）；eslint 本次相关文件 0 error。
说明：验收中命中一次 Vite 模块缓存未失效（同一 URL 返回旧编译产物），重启 dev 服务后复验通过，非代码问题。

#### 拟加菜单（未落库，等后端任务写库）

| 字段 | 值 |
|---|---|
| name | 发票管理 |
| parentId | 679（财务管理） |
| path | `invoice` |
| component | `erp/finance/invoice/index` |
| type / sort / visible / status | 2 / 3 / true / 0 |
| 按钮权限（如角色需细分） | `erp:finance-invoice:query`、`erp:finance-invoice:create`、`erp:finance-invoice:update`（与后端 `@PreAuthorize` 一致） |

### 9.3 阶段 5 · L14 尾活（完成，无代码改动）

- `handleUnlock` 现状复核：`src/views/system/user/index.vue` 单 `<script setup>` 块内（第 428 行），由 `handleCommand`（363 行）分发、下拉项 `command="handleUnlock"` 且 `checkPermi(['system:user:unlock'])` 控制显隐；既有 commit `a56e267` 已修复，无需再改。
- 全仓同类扫描（脚本 `D:\...\tmp\scan-l14-enhanced.cjs`，遍历 src 下全部 .vue）：
  - 模式 A「非 setup 块调用 setup 内定义」：**0 命中**。
  - 模式 B「模板事件处理器在文件内完全无声明」：**1 文件命中**，为 `src/components/bpmnProcessDesigner/package/penal/form/ElementForm.vue` 的
    `openFieldForm/removeField/openFieldOptionForm/removeFieldOptionItem`——经核对**全部位于 HTML 注释内**（第 39–185 行），属被注释掉的旧模板，不是可达代码；
    同一扫描确认 BPMN 节点组件的 `blurEvent/clickIcon` 成员来自 `defineProps`，4 个登录页的 `handleBackLogin` 来自 `useLoginState()` 解构，均合法。
  - 结论：无需修复、无未决项。
- 运行验收（租户 1）：对 linjing 连续错误密码 3 次 → 登录返回「账号已锁定」；admin 会话在「系统管理/用户管理」搜索 linjing → 更多 → 解锁账号 → 确认，
  弹「已解锁」；随后再次错误登录返回「账号密码不正确」（锁定已清除）。**解锁入口可达且真实调通接口** ✅
  说明：未修改任何账号密码；仅通过既有接口制造并清除一次锁定。

### 9.4 阶段 2 / 阶段 4 门禁回检（2026-12-02 01:35 前后）

| 门禁 | 检查 | 结果 |
|---|---|---|
| 阶段 2 · 算例批次 | `GET /erp/mrp/run/page`（admin token） | `total=0`，**无算例批次**；`progress-backend.md` 未记录批次号与四列期望值（阶段 B 仍为「进行中」） |
| 阶段 2 · MRP 菜单 | `GET /system/menu/list` 过滤 mrp/物料需求 | **0 行**；admin 侧栏无 MRP 入口 |
| 阶段 4 · 原始订单接口 | `/v3/api-docs/all` 过滤 source-order / orig / original-order | **0 个接口**（后端进度 §阶段 4 C2 标注「进行中」） |

处置：阶段 2/4 按规格**停手写明**，不猜契约、不落菜单/授权。

#### MRP 拟加菜单（未落库，供后端任务执行；补全 §7.1）

| 字段 | MRP 运算 | MRP 建议 |
|---|---|---|
| name | MRP 运算 | MRP 建议 |
| parentId | 1162（生产制造） | 1162（生产制造） |
| path | `mrp/run` | `mrp/suggestion` |
| component | `erp/mrp/run/index` | `erp/mrp/suggestion/index` |
| type / sort / visible / status | 2 / 90 / 1 / 0 | 2 / 91 / 1 / 0 |
| 按钮权限 | `erp:mrp:query`、`erp:mrp:generate` | `erp:mrp:query`、`erp:mrp:update`、`erp:mrp:convert` |

（与后端 `ErpMrpController` 的 `@PreAuthorize` 串一致；菜单挂载后侧栏可达，DEV 直达路由 `/erp/mrp/run`、`/erp/mrp/suggestion` 保留不影响。）

### 9.7 菜单拟加数据 · 最终口径（前端窗口定稿，待后端任务落库）

> 后端阶段 5b 因 §7.1 的父菜单/权限串为“待定”而停手。以下为**定稿值**，以后端当前代码 `ErpMrpController`
> （commit `5ffae18d`）的 `@PreAuthorize` 为准；仅新增 `system_menu` 行，**不新增 `system_role_menu`**（admin 超管可见，避免授权类扩散）。

**A. MRP（父菜单 1162 生产制造）**

| name | path | component | type | sort | perm |
|---|---|---|---|---|---|
| MRP 运算 | `mrp/run` | `erp/mrp/run/index` | 2 | 90 | `erp:mrp:query` |
| MRP 建议 | `mrp/suggestion` | `erp/mrp/suggestion/index` | 2 | 91 | `erp:mrp:query` |
| 按钮·执行运算 | - | - | 3 | 1 | `erp:mrp:generate` |
| 按钮·改建议量 | - | - | 3 | 2 | `erp:mrp:update` |
| 按钮·转正式单 | - | - | 3 | 3 | `erp:mrp:convert` |
| 按钮·作废 | - | - | 3 | 4 | `erp:mrp:update` |

**B. 发票管理（父菜单 679 财务管理）**

| name | path | component | type | sort | perm |
|---|---|---|---|---|---|
| 发票管理 | `invoice` | `erp/finance/invoice/index` | 2 | 3 | `erp:finance-invoice:query` |
| 按钮·登记发票 | - | - | 3 | 1 | `erp:finance-invoice:create` |
| 按钮·作废 | - | - | 3 | 2 | `erp:finance-invoice:update` |

**C. 原始订单（父菜单 651 销售管理）**

| name | path | component | type | sort | perm |
|---|---|---|---|---|---|
| 原始订单 | `raw/order` | `erp/raw/order/index` | 2 | 95 | `erp:raw-order:query` |
| 按钮·录入 | - | - | 3 | 1 | `erp:raw-order:create` |
| 按钮·修正 | - | - | 3 | 2 | `erp:raw-order:update` |
| 按钮·转换 | - | - | 3 | 3 | `erp:raw-order:convert` |
| 按钮·关闭/重开 | - | - | 3 | 4 | `erp:raw-order:close` / `erp:raw-order:open` |
| 按钮·作废 | - | - | 3 | 5 | `erp:raw-order:void` |

说明：原始订单详情为 DEV 直达路由 `/erp/raw/order/detail/:id`，菜单只需挂列表页；生产环境详情入口由列表页跳转（静态路由需另行随菜单一并放行）。

### 9.8 阶段 4 · C2 原始订单前端（完成 + 运行时验收）

门禁：`/v3/api-docs/all` 新增 18 个接口（`/erp/raw-order/*` 13 个 + `/erp/customer-item-map/*` 4 个 + 反向映射），后端 commit `55f2d27c` 已完成。

交付：
- `src/api/erp/raw/order/index.ts`：13 接口 + VO/枚举/文案 + 客户物料对照分页。
- `src/views/erp/raw/order/index.vue`：列表页（客户/客户单号/类型/状态/渠道/接收时间 + **超期未转**开关）；录入入口；修正/关闭/作废。
- `src/views/erp/raw/order/detail.vue`：详情页（行级已转/未转、已生成系统单、转换/修正/版本/关闭/作废/重开）。
- `components/RawOrderFormDialog.vue`：录入/修正（主子单手工录入、附件、客户料号→内部物料对照选择、乐观锁版本）。
- `components/RawItemMatchDialog.vue`：匹配建议（归一化）+ 已登记映射，人工确认后回填内部物料。
- `components/RawOrderConvertDialog.vue`：行级拆转（数量/成交价/税率/账户/销售员），幂等键随机生成；缺价/冻结/超转由后端拦截并原样提示。
- `components/RawOrderVersionDialog.vue`：版本快照列表 + 两版本差异（HEADER/ITEM_* 的字段原值/新值）。
- 双向跳转：原始单详情「已生成系统订单」→ `/sales/business/order?openId=`（列表 onMounted 自动开详情）；
  系统订单详情新增「来源原始单」区块（`trace-by-sale-order`），点击回原始单详情。
- 路由：仅 DEV 直达 `/erp/raw/order`、`/erp/raw/order/detail/:id`。

运行时验收（admin，租户 1，全部 TEST-OVERNIGHT 数据）：

| 用例 | 结果 |
|---|---|
| 列表 + 全部筛选 | 14 条测试单正常渲染 ✅ |
| 超期未转 | 勾选「仅看超期」后仅剩 `TEST-OVERDUE-652109`（2026-11-20）✅ |
| 录入（UI） | 客户/客户单号/类型 + 添加行 + 客户料号 `TEST-CUST-A` → 匹配弹窗命中映射 7218（PP纺粘无纺布 100g）→ 数量 5/参考价 10 → 提交成功，生成 `TEST-FE-RAW-20261202-A v1`（id=16）✅ |
| 转换（整行） | id=16 转换 5×8 → `XSDD20261202000018`，行状态「全转」、剩余 0 ✅ |
| 拆转 | id=14 转换 0.5/1 → `XSDD20261202000020`，状态「部分转」、已转 0.5/剩余 0.5 ✅ |
| 缺价拦截 | 单价留空提交 → 后端原文「原始订单行(TEST-CUST-A)缺少成交价：必须填写大于 0 的成交单价…」，弹窗保留 ✅ |
| 版本快照/差异 | id=12（v3）→ 列表 v1/v2/v3；v2→v3 差异含 sourceChannel、receivedTime、quantity 12→10、productId 空→7218 等 ✅ |
| 双向跳转 | 原始单 id=15 → 系统单 15071 详情显示「来源原始单 TEST-OVERDUE-652109 v1 / 行 1 / 3」；反点客户单号回原始单详情 ✅ |
| 附件上传 | 表单含 UploadFile；**IAB 不支持文件选择器**，未做真实上传（组件与接口已就绪）⚠️ |
| 客户冻结拦截 | 试转 `TEST-FROZEN-RAW` 所用客户 6061 实际未冻结，转换成功（客户校验由后端保证，未构造冻结客户）⚠️ |

说明：验收在测试单上产生 4 张系统销售订单（15018/15019/15020 + id13 的 15019）；均为 TEST-OVERNIGHT 数据，未触碰真实业务单。
菜单：原始订单挂 销售管理（651），拟加数据见 §9.7-C；本轮先用 DEV 直达路由验收。

门禁：vue-tsc 30 条 / 23 组（无新增）；`eslint src/api/erp/raw src/views/erp/raw` 0 error。

### 9.9 阶段 2 · MRP 数据验收（数据项全部通过；菜单门禁未满足）

后端已补记算例（progress-backend §阶段 5a）：批次 **MRP20261202000002（id=2）**，3 条建议及四列期望值。

前端核对（UI + API）：

| 类型 | 物料 | 毛需求 | 可用 | 在途 | 净需求 | 建议量 | 来源单 | 结果 |
|---|---|---:|---:|---:|---:|---:|---|---|
| 工单 | M-F-003 | 200 | 180 | 0 | 20 | 20 | XSDD20261202000015 | ✅ |
| 请购 | M-F-004 | 200 | 140 | 0 | 60 | 60 | XSDD20261202000016 | ✅ |
| 请购 | M-R-005 | 2 | 0 | 0 | 2 | 2 | XSDD20261202000015（BOM 0.1×20） | ✅ |

逐项操作：
- 改建议量：M-R-005 建议量 2→3 保存成功（API 复核 `suggestCount=3`）✅
- 转正式单：M-F-004（请购 60）→ 弹窗选供应商 5056 → 成功提示「已生成采购订单草稿：**CGDD20261202000001**」；API 复核建议 `status=1`、`bizNo=CGDD20261202000001` ✅（即 biz_no 回显）
- 作废：M-R-005 作废并确认 → API 复核 `status=2` ✅
- 批次/双 tab：批次 MO20261202000002 状态「已生成建议」；请购/工单双表分别展示 2/1 行 ✅

**门禁缺口（唯一）**：`system_menu` 仍无 MRP 行，admin 侧栏无 MRP 入口。后端阶段 5b 因拟加数据此前为“待定”而停手；
本窗口已在 §9.7 给出定稿（父菜单 1162、两条菜单、权限串 `erp:mrp:query/generate/update/convert`、仅菜单行不授角色）。
需后端任务按 §9.7 落库后，侧栏可见性一项方可复验；数据验收不受影响（本轮经 DEV 直达路由 + admin token 完成）。

### 9.10 MRP 菜单落库完成 · 阶段 2 门禁关闭（2026-12-02 02:1x）

后端已按 §9.7 落库 `system_menu`：
- 13535 `MRP运算`（parent 1162，path `mrp/run`，component `erp/mrp/run/index`）
- 13536 `MRP建议`（parent 1162，path `mrp/suggestion`，component `erp/mrp/suggestion/index`）
- 按钮权限 13537–13541：`erp:mrp:query/generate/update/convert`

运行时（admin，租户 1）：
- 侧栏「生产制造」下出现「MRP运算」「MRP建议」✅
- 点击 `MRP运算` → `/production/mrp/run`，批次 MRP20261202000002 与建议表正常渲染 ✅
- 点击 `MRP建议` → `/production/mrp/suggestion`，3 条建议及状态（待确认/已转正式单 CGDD20261202000001/已作废）正常 ✅

**阶段 2 门禁闭合**：算例批次 + 四列期望 + admin 侧栏菜单三项全部满足；数据验收见 §9.9。

---

## ⑩ 批次 · 苹果式极简改造 / 风险验证码 / 路由收口（2026-12-02 09:0x 起）

接管核对：本地/远端 HEAD `7ea2e63` 一致，工作区干净；基线 vue-tsc 30 条 / 23 组、eslint 8 文件 / 10 error / 3 warning。

### 10.1 第⑩项 · 苹果式极简视觉改造（主项）

**设计令牌（集中定义）**：`src/styles/apple-theme.scss` 新增 `--ap-*` 令牌（主色 #0071e3、状态四档低饱和色、`--ap-bg-page #f5f5f7`、`--ap-border #e5e5ea`、`--ap-radius-card 12px`、字体栈、标题 28px/正文 14px/行高 1.65、24px 间距刻度），页面样式只引用令牌，不写色值。

**全局主题层**：
- `var.css` 内容区背景改 `#f5f5f7`。
- 表格：1px `--ap-border` 横线、取消竖线、表头浅灰、去粗底边。
- 标签：统一 22px 低饱和浅底胶囊（绿/蓝/橙/灰）。
- 卡片 12px 圆角 + 发丝边框；侧栏保留毛玻璃，展开态选中项浅蓝圆角；顶栏弱化。
- 新增 `.ap-page-title`（28px）/`.ap-page-sub`。

**工作台重做**（`src/views/erp/home/index.vue`，原销售/采购统计页整体替换）：
- 四卡：待发运（单/件）、待签收（单/件）、采购在途（件）、应收账款（元）；
- 出货趋势：近 14 天已审核出库金额细线图（ECharts 颜色运行时读令牌）；
- 今日待办：由已拉取的待发运/待签收/在途派生（不调用额外接口）；
- 出货追踪：最近 6 张发运单的节点时间线（`/erp/sale-shipment/timeline`）；
- **库存预警**：后端无现成聚合接口，按口径隐藏，未造数据。
- 数据层 `src/api/erp/home/index.ts`：分页拉全量（上限 30 页），所有请求带 `silentError`。

**L132 权限收口**：
- 工作台每块先 `checkPermi`：`erp:sale-out:query` / `erp:sale-shipment:query` / `erp:purchase-order:query`；无权限不调接口、不渲染。
- `/index`（`src/views/mes/home/index.vue`）：无 `mes:home:query` 时不调 summary、不渲染统计区，只留欢迎条与快捷入口；其局部样式同步改用全局令牌（去掉 17 处页面级色值与渐变）。

**登录页**：去掉背景图与遮罩，纯 `#f5f5f7` 背景、白色卡片、32px 大标题、单色主按钮（覆盖渐变）。

**验收证据**：
- 四卡数字与接口重算一致：待发运 3 单/26 件、待签收 1 单/80 件、采购在途 330 件、应收 17,083.30 元（重算脚本输出完全一致）。
- 全站抽查：工作台、销售订单、采购订单、产品库存、MES 库存现有量、系统用户管理（分页、筛选、弹窗校验）正常；截图见 `docs/assets/next-batch/`。
- linjing（业务账号）落地 `/index`：0 个 `.el-notification`、0 个 `.el-message`，统计区隐藏、快捷入口可见。
- `node scripts/check-route-paths.mjs`：通过。
- `pnpm build:local`：命中已知 rolldown panic（`compute_cross_chunk_links.rs:584`，`Symbol "easeInOutCubic" ... should belong to a chunk`）——按约定记录签名，不修工具链，验收以 dev 模式完成。

### 10.2 第二项 · 风险触发式验证码前端接线

契约（后端 `progress-backend.md` 第⑪项专节）：业务码 `1002000011`；请求字段沿用 `captchaVerification`；锁定时不要求滑块。

实现：
- `src/config/axios/service.ts`：新增 `code === 1002000011` 分支，**不弹全局错误**，`Promise.reject({ code, msg })` 交由登录页处理。
- `src/views/Login/components/LoginForm.vue`：
  - 新增 `needRiskCaptcha`；`Verify` 渲染条件改为「环境开启 || 风险触发」；
  - `getCode()`：风险态下再次点登录直接弹滑块；
  - `handleLogin` 捕获 `1002000011` → 置风险态 → `nextTick` 后 `verify.show()` → 提示后端原文；
  - 滑块 `@success` 走同一 `handleLogin(params)`，请求体带 `captchaVerification` 重试；
  - `loading.value?.close()` 兜底，避免登录失败时 finally 二次抛错。
- 未改后端、未改 `.env.local`；本地 `VITE_APP_CAPTCHA_ENABLE=false` 直登逻辑不变。

验收：
- 真实触发：对 admin 错误密码 1 次（阈值 1）后，UI 用正确密码登录 → 后端返回 1002000011 → 页面提示「登录需要验证码：请完成滑块验证后重试」并弹出滑块（文本「请完成安全验证 向右滑动完成验证」），无错误 notification。
- 滑块完成后自动重试：后端访问日志 `/system/auth/login` 参数含 `captchaVerification`（真实 token），登录成功落地工作台。
- 直登回归：成功登录后风险基线清零，再次 admin 直登无滑块、无验证码组件。
- 基线：vue-tsc 30/23、eslint 8/10/3，无新增。

### 10.3 第三项 · 路由收口（门禁五点全过）

门禁核对（admin，租户 1）：
1. 菜单行已落库：MRP `13535`/`13536`；发票 `13542`（+按钮 13543/13544）；原始订单 `13545`（+按钮 13546–13551）。
2. 侧栏可见：生产制造 → MRP运算/MRP建议；财务管理 → 发票管理；销售管理 → 原始订单。
3. 动态页面可打开：`/production/mrp/run`、`/production/mrp/suggestion`、`/finance/invoice`、`/sales/raw/order` 均正常渲染。
4. 接口权限正常：页面列表数据加载无 403；admin 已含 `erp:finance-invoice:*`、`erp:raw-order:*`。
5. 全仓扫描：`/erp/mrp/*` 仅剩 API URL/文档；`/erp/finance/invoice` 仅路由；`/erp/raw/order` 引用集中在详情返回与列表跳转，已一并改为新路径常量。

执行：
- `remaining.ts`：删除 MRP、发票、原始订单列表的 DEV 直达路由；新增旧地址重定向：
  `/erp/mrp/run` → `/production/mrp/run`、`/erp/mrp/suggestion` → `/production/mrp/suggestion`、
  `/erp/finance/invoice` → `/finance/invoice`、`/erp/raw/order` → `/sales/raw/order`。
- 原始订单详情 `/erp/raw/order/detail/:id` 保留为隐藏静态路由（非菜单），`activeMenu` 改 `/sales/raw/order`；`goBack` 改 `/sales/raw/order`。
- `pathConstants.ts` 新增 `SALE_OUT_LIST`、`SALE_SHIPMENT_LIST`、`PURCHASE_ORDER_LIST`、`FINANCE_RECEIPT_LIST`、`SALE_ORDER_LIST`、`RAW_ORDER_LIST`、`RAW_ORDER_DETAIL`，工作台与双向跳转全部改用常量（`check-route-paths` 通过）。

验收：
- 旧路径访问：`/erp/mrp/run`→`/production/mrp/run`、`/erp/mrp/suggestion`→`/production/mrp/suggestion`、`/erp/finance/invoice`→`/finance/invoice`、`/erp/raw/order`→`/sales/raw/order` 全部 302 到新路径。
- 双向跳转回归：销售订单 15071 详情「来源原始单」→ `/erp/raw/order/detail/15`；原始单详情「返回」→ `/sales/raw/order`，均正常。
- 业务账号 linjing：侧栏无 MRP/发票/原始订单（无对应授权），未强行访问；菜单可见性与授权一致，未做任何授权变更。
- 基线：vue-tsc 30/23、eslint 8/10/3，无新增。

---

## ⑪ 批次 · 工程三件 / tsc 存量清理 / 附件接口验证 / 发票往来方（2026-12-02 09:4x 起）

接管核对：HEAD `5abb250` = origin/main，工作区干净；基线 vue-tsc 30 条 / 23 组、eslint 8 文件 / 10 error / 3 warning。

### 11.1 第一项 · ⑧二期工程三件

1. **.bak 清理**：全仓 `find -iname "*.bak"` 与 `git ls-files '*.bak'` 均为 0。4 个文件
   `src/api/mes/cal/plan/team.ts.bak`、`src/api/mes/cal/shift/index.ts.bak`、
   `src/api/mes/dv/checkplan/machinery.ts.bak`、`src/api/mes/dv/checkplan/subject.ts.bak`
   已在既有 commit `a56e267`（清理 .bak 残留）删除，本轮无需重复删除，也未发现引用。
2. **README**：技术栈版本已是实际值（Vue 3.5.34 / Vite 8.1.4 / Element Plus 2.13.7 / TS 6.0.3）；
   新增「本项目说明（拓普 ERP）」：定位、配套后端、本地启动（pnpm dev / 48082 / 租户 1 与本地关验证码）、
   生产构建密钥门禁、无密钥口令声明。commit `32c27ca`。
3. **生产构建默认值门禁**：新增 `scripts/check-prod-encrypt-env.mjs`，只读跟踪的 `.env` + `.env.prod`，
   支持命令行 `VITE_*` 覆盖；`VITE_APP_API_ENCRYPT_ENABLE=true` 时若
   `REQUEST_KEY=..._000` / `RESPONSE_KEY=..._111` 或为空则构建前失败（不打印密钥）。仅 `build:prod` 前置，其他模式不变。commit `8ab4c57`。
   - 默认值实测：`pnpm build:prod` 在打包前被拦截，明确列出两个键。
   - 覆盖实测：`VITE_APP_API_ENCRYPT_REQUEST_KEY=test-build-key-0001 VITE_APP_API_ENCRYPT_RESPONSE_KEY=test-build-key-0002 pnpm build:prod`
     门禁放行，随后命中已知 rolldown panic（`compute_cross_chunk_links.rs:584`，`easeInOutCubic`），按约定记录。

### 11.2 第二项 · 自研目录 vue-tsc 存量清理

范围：`src/views/erp`、`src/api/erp`、`src/views/mes`、`src/api/mes` 的自研文件（AI 目录按上游处理未动）。
修复 **9 条 / 5 文件**（全部仅类型，无运行时行为变化）：
- `src/api/erp/stock/stock/index.ts`：`StockVO` 补可选 `productName`（列表已有返回，详情标题使用）。
- `src/views/erp/stock/stock/index.vue`：随 VO 修复 TS2339。
- `src/views/mes/home/HomeKpiCards.vue`：为卡片/芯片定义 `KpiCard/KpiChip` 类型，消除 union 上 `dot` 访问错误（2 条）。
- `src/views/mes/home/index.vue`：user 类型断言取 `username`；summary 初始值补齐 5 个 VO 字段（2 条）。
- `src/views/mes/qc/ipqc/index.vue`：`queryParams.code` 显式 `string | undefined`。
- `src/views/mes/wm/returnsales/ReturnSalesForm.vue`：表单类型补 `erpReturnNo/erpOutNo` 可选字段（3 条）。
结果：vue-tsc **30 → 21 条**，文件 17 → 12，身份组 23 → 16，无新增；剩余 21 条均为范围外（layout 3、ai 10、oa 3、system 5）。
eslint 保持 8 文件 / 10 error / 3 warning；dev 冒烟工作台、销售订单、原始订单均正常（0 错误提示）。

### 11.3 第三项 · 原始订单附件接口级验证

- 上传：`POST /admin-api/infra/file/upload?directory=test-next`（multipart `file`），测试文件 `TEST-NEXT-ATTACH.txt`；
  返回 URL `http://127.0.0.1:48080/admin-api/infra/file/4/get/test-next/20261202/TEST-NEXT-ATTACH.txt`。
- 绑定：`POST /erp/raw-order/receive` 创建 `TEST-NEXT-20261202-ATTACH`（id=22，客户 6056，行 TEST-CUST-A×1，`fileUrl=上述 URL`）。
- 回显：`GET /erp/raw-order/get?id=22` 返回同一 `fileUrl`，行数据完整。
- 前端一致性：`RawOrderSaveReqVO/RawOrderVO` 字段名均为 `fileUrl`；`UploadFile` 默认走 `VITE_BASE_URL+VITE_API_URL+/infra/file/upload`（server 模式），与接口一致，**零代码改动**。
- 结论：附件字段「接口级已验」；浏览器文件选择器点选仍未验（IAB 不支持 file chooser），如实区分。

### 11.4 第四项 · 发票「往来方」改后端参数（门禁通过）

门禁：后端进度专节已落契约 **`counterpartyId`（Long，party_id 等值匹配）**。
实现：发票列表「往来方」改为可搜索下拉（客户/供应商合并，value=partyId），参数 `counterpartyId` 传入分页接口；
删除页内过滤逻辑与提示；其余筛选/分页不变。commit `ecd9636`。
验收：
- 选特斯拉（6056），测试用 pageSize=2：第 1 页 2 条均为特斯拉（total 4）；翻到第 2 页仍 2 条特斯拉；
  后端日志 `finance-invoice/page` 两次请求参数均为 `{counterpartyId=6056, pageNo=1/2, pageSize=2}`。
- 清空筛选：total 恢复 5，参数不再带 `counterpartyId`。
- vue-tsc 21 条 / eslint 同上，无新增。

---

## 超长批（2026-12-02 09:5x 起）

接管：HEAD `404aa6b` = origin/main，工作区干净；基线 vue-tsc 21 条/16 组、eslint 8 文件/10 error/3 warning。

### 超长 1 · 第⑩项全量视觉巡检

范围覆盖 18 页（截图均存 `docs/assets/marathon/`）：

| 页面 | 发现 | 处理 | 截图 |
|---|---|---|---|
| 工作台 | 正常（四卡/趋势/待办/预警） | — | workbench.png |
| 销售订单 | 正常，表格细线/浅底标签 | — | sale-order.png |
| 销售出库 | 正常（宽表横向滚动） | — | sale-out.png |
| 销售退货 | 正常 | — | sale-return.png |
| 退款单 | 正常 | — | sale-refund.png |
| 采购订单 | 正常 | — | purchase-order.png |
| 采购入库 | 正常 | — | purchase-in.png |
| 产品库存 | 正常 | — | stock.png |
| 发票管理 | 标签入场动画截图时未完成（复拍正常）；按钮/细线/圆角符合令牌 | — | invoice.png / invoice-after.png |
| 原始订单列表 | 正常 | — | raw-order-list.png |
| 原始订单详情 | 「作废」实心按钮白字白底不可见（全局 `.el-button--default` 覆盖了 danger 底色） | 修全局语义按钮样式，危险/成功/警告实心按钮按令牌着色 | raw-order-detail.png → raw-order-detail-after.png |
| MRP 运算 | 运算时间显示 epoch 数字 | 改 `formatDate` 展示 | mrp-run.png → mrp-run-after.png |
| MRP 建议 | 正常 | — | mrp-suggestion.png |
| 发运单 | 正常（「运单号」label 换行，记录不修） | — | shipment.png |
| MES 库存现有量 | 正常 | — | mes-material-stock.png |
| MES 仓库设置 | 正常；加载时弹 4 个上游「取消默认仓」确认框（既有逻辑，未改，记录） | — | mes-warehouse.png |
| 小普智询 | 会话列表滚动条粗灰，风格不一致 | 全局细滚动条样式 | ai-chat.png → ai-chat-after.png |
| 登录页 | 正常 | — | login.png |

**打印预览**：销售订单页无打印入口（源码仅 `TODO 支持打印`），无法抽查；按口径只记录、不新增打印功能。

### 超长 2 · eslint 自研存量清理

- 自研修复（5 处）：`mes/home/HomeKpiCards.vue` 自闭合标签×2、`mes/home/index.vue`×2、`erp/purchase/order/index.vue` 属性换行×1。
- 结果：eslint **8 文件/10 error/3 warning → 5 文件/6 error/2 warning**；自研部分 **清零**。
- 剩余均为上游/生成文件：layout/AiFloatBall 3、ai/chat ConversationList 1、ai/chat ConversationOutline 2（error）；auto-imports.d.ts、MessageList（warning）。
- commit `e960821`。

### 超长 3 · 工作台库存预警接线（门禁通过）

- 后端契约（progress-backend「超长批 · 阶段二」，commit `dd07ebb6`）：`GET /admin-api/mes/wm/material-stock/alert-list`，权限 `mes:wm-material-stock:query`，无参数，返回 `{total, items:[{itemId,itemCode,itemName,stockQuantity,safetyStock,shortage}]}`。
- 实现：`WmMaterialStockApi.getMaterialStockAlertList`（silentError）；工作台按权限渲染预警块（总数 + 清单 + 缺口标签 + 跳转），无权限不调用不渲染。
- 验收：admin 工作台可见 **5 项**（M-R-005/006/007、M-F-005/006，库存 0/安全 100/缺 100），与接口一致；linjing 无该权限且无法进入工作台（落 `/index`），全程 0 notification/0 message。
- commit `a0f0411`。

### 超长 4 · 小普智询无模型状态收口

- 现状：点击「新建对话」后端返回「聊天角色不存在」，全局 toast 直接弹后端原文。
- 收口：`createChatConversationMy` 加 `silentError`；`ConversationList.createConversation` 捕获后提示「小普智询尚未完成初始化（未配置聊天角色/模型），请先在「AI 控制台」接入模型后再试。」；无会话发送文案改为同口径提示；不改聊天逻辑与接口。
- 验收：无模型状态页面可打开、新建对话给友好提示、无后端原文/无异常风暴；截图 `docs/assets/marathon/ai-chat-no-model.png`。
- commit `c6bdfe8`。

---

## 去品牌化批（2026-12-02 10:3x 起）

接管：HEAD `d718a53` = origin/main，工作区干净；基线 vue-tsc 21 条/16 组、eslint 5 文件/6 error/2 warning。

### 替换口径
- 系统标题 / 侧栏 Logo / 页签：**拓普ERP**
- 登录页主标题：**平湖拓普特种织物 ERP 管理系统**
- 页脚：**平湖拓普特种织物有限公司**

### 逐处处置（展示层）
| 位置 | 原词 | 处置 |
|---|---|---|
| `.env` | VITE_APP_TITLE=拓普管理系统 | 拓普ERP |
| `index.html` | 拓普管理系统（keywords/description） | 拓普ERP |
| `src/views/Login/Login.vue` | 拓普管理系统 / 拓普特种织物有限公司 | 平湖拓普特种织物 ERP 管理系统 / 平湖拓普特种织物有限公司 |
| `src/layout/components/Footer/src/Footer.vue` | 使用应用标题作版权 | 固定「平湖拓普特种织物有限公司」，移除无用 title |
| `README.md` | 上游脚手架品牌宣传/演示地址/架构图 | 整体重写为拓普ERP 项目说明（技术栈/启动/构建/检查） |
| `src/views/Home/Index.vue` | 上游品牌项目名与仓库链接 | 中性项目名与「内部仓库」，外链改 `#` |
| `src/permission.ts`、`bpmnProcessDesigner/*`、`DiyEditor/index.vue`、`FormCreate/*`、`Pagination`、`Search`、`tagsView`、`formCreate`、`vite.config.ts`、`apple-theme.scss` 等注释 | 含上游品牌词/作者名的 issue/PR 链接与说明 | 改为「内部记录（略）」或中性表述 |
| `useApiSelect.tsx` | 面向控制台的「上游产品名标准返回」 | 「后端标准返回」 |
| `GenerateInfoForm.vue` | 注释 原上游示例包名 | `com.example.system` |
| `ItemConsumeList.vue` | 注释中的上游路径 | 改为 `src/views/mes/pro/feedback` |
| DiyEditor NoticeBar/TabBar/Carousel 默认资源 | 供应商图片域名 | 置空，避免加载供应商资源 |
| `package.json` | 原上游包名，repo/bugs/homepage 指向上游 | `tuopu-ui`，仓库指向 `lxw000727-tech/tuopu-ui` |
| `.image/common/*.png` | 4 个品牌命名架构图（已无引用） | 删除 |
| `public/logo.gif`、`src/assets/imgs/logo.png`、`avatar.jpg` | 上游吉祥物图（无引用） | 删除 |
| `src/assets/imgs/avatar.gif` | 上游吉祥物默认头像 | 替换为中性灰蓝人形头像（同路径，无引用改动） |
| `docs/d-phase-frontend-report.md` | 日志文件名 原上游日志文件名 | 「后端服务日志」 |

### 豁免清单
1. `.vscode/settings.json` 拼写词典 1 处：编辑器工具配置，不进产品界面，未改。
2. `doc.iocoder.cn` 文档链接（194 文件/216 处，均在 `DocAlert` 组件内）：属供应商文档 URL，不在本次关键词清单；且 `.env` 已配置 `VITE_APP_DOCALERT_ENABLE=false`，运行时**不渲染**；未做 216 处批量改写。
3. `LICENSE` 文件按红线保留未动（无品牌词命中）。
4. 程序标识符：全仓 `find` 命名与依赖名已无品牌词；未改任何目录、变量、组件、CSS 类、接口路径、字典或权限标识。

### 验收
- **关键词复核**：按关键词清单 grep（排除 node_modules/.git/dist）仅剩 `.vscode/settings.json` 词典 1 处（豁免）；展示层为 0。
- **截图**（`docs/assets/debrand/`）：`login.png`（新主标题+公司页脚）、`home.png`（侧栏「拓普ERP」+页签「拓普ERP - 首页」）、`workbench.png`、`list-footer.png`（销售订单页脚公司名）。
- **运行时冒烟**：8 个主要路由无品牌文本、无破损图片；页签均为「拓普ERP - 页面」；登录/菜单可达。
- **pnpm install --frozen-lockfile**：通过（name 改 `tuopu-ui` 无碍）。
- **基线**：vue-tsc 21 条/16 组（无新增），eslint 5 文件/6 error/2 warning（不变）。

---

## 收尾小批（2026-12-02 11:3x）

接管：HEAD `1ff40c7` = origin/main，工作区干净；基线 vue-tsc 21 条/16 组、eslint 5 文件/6 error/2 warning。

### 1 · 发运单「运单号」列
- 原为 `prop + min-width=130`，在宽表 + 固定操作列下被挤压/换行。
- 改为固定 `width=160`，表头与单元格 `white-space: nowrap`，内容 `overflow:hidden; text-overflow:ellipsis`，并保留 `title` 与 `show-overflow-tooltip`（悬停看全量）。
- 截图：`docs/assets/closing2/waybill-before.png`（修正前）、`waybill-after.png`（修正后，横向滚动到该列展示）。其余列宽与固定操作列未变。
- commit `3115918`。

### 2 · 销售订单打印
- 入口：销售订单详情底部新增「打 印」（`v-hasPermi=['erp:sale-order:query']`，无新增权限/菜单）；`SaleOrderForm` 通过 `print` 事件交给列表页。
- 实现：新增独立组件 `SaleOrderPrintDialog.vue`，弹窗即打印预览，复用 `SaleOrderApi.getSaleOrder`；不修改详情页展示与逻辑。
- 内容：公司抬头「平湖拓普特种织物有限公司」、销售订单标题、单号/日期/客户/状态、明细（物料/数量/单价/金额）、合计（含税金额）、备注、制单与打印时间；黑白细线表格，`@page A4 portrait`，`@media print` 仅显示打印单据。
- 口径修正：详情接口 `customerName` 为空 → 用客户精简列表按 customerId 映射；明细无 `totalPrice` → 金额按 数量 × 单价 计算（与详情页一致）。
- 截图：`docs/assets/closing2/sale-order-print.png`（预览：XSDD20261202000032，明细 100.00、合计 113.00，与详情页一致）；`sale-order-detail-normal.png`（详情页正常样式对照，无打印样式污染）。
- commit `e99442a`。
- 说明：预览与打印样式已验证；原生打印对话框未做自动化截图（浏览器 `window.print` 已接线）。

### 收尾
- vue-tsc **21 条/16 组**、eslint **5 文件/6 error/2 warning**，均无新增。
- dev `:80` 正常。

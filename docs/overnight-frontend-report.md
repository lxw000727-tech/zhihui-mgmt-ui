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
- 最终仓库状态：`git status` 干净；本窗口全部提交已推送至 origin/main（`bb25c88`、`1f11307`、`380bc64`、`9b7133b`、`fced1b4`、`e6ec4a7`、`ff213ca`、`786bed2`、`ca609f6` 及本次收尾 docs 提交）。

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

### 9.4 阶段 2 / 4 门禁（均已通过）

| 阶段 | 门禁检查（截至 02:15） | 结论 |
|---|---|---|
| 2 · MRP 数据验收 | 批次 `MRP20261202000002` + 四列期望已记录；MRP 菜单 13535/13536 已落库，admin 侧栏可见并可进入 | **门禁闭合，数据项全部通过** |
| 4 · C2 原始订单 | `/v3/api-docs/all` 新增 `/erp/raw-order/*` 与 `/erp/customer-item-map/*` 共 18 接口（`55f2d27c`） | **门禁通过，整段完成**（见 §9.7） |

MRP 菜单落库后已复验：侧栏「生产制造 → MRP运算 / MRP建议」→ `/production/mrp/run`、`/production/mrp/suggestion` 均正常渲染。

### 9.5 门禁对账（最终工作区）

- vue-tsc：**30 条 / 23 组**，与基线 31/24 为子集且无新增身份（本批 mrp/invoice/raw 文件 0 报错）。
- eslint（`npx eslint ./src --no-cache -f json`）：**8 文件 / 10 error / 3 warning**，与基线一致；新增文件 0 error。
- `git status --porcelain`：空。

### 9.6 未完成项（断点）

1. **发票/原始订单菜单未落库**：两页均以 DEV 直达路由验收；拟加菜单见进度 §9.7-B/C（不影响功能验收）。
2. 发票列表「往来方」若需服务端过滤，需后端补 `partyId/partyName` 查询参数（本轮按红线未改后端，当前为当前页内过滤并提示）。
3. 原始订单附件上传：IAB 不支持文件选择器，未做真实上传（UploadFile 组件与接口已就绪）。
4. 原始订单「客户冻结」拦截未现场构造（所试客户实际未冻结）；后端已实现并单测覆盖。

### 9.7 阶段 4 · C2 原始订单（完成 + 运行时验收）

- 后端门禁通过：`/erp/raw-order/*` 13 个 + `/erp/customer-item-map/*` 4 个（`55f2d27c`）。
- commit **`ff213ca`**，交付：
  - `src/api/erp/raw/order/index.ts`（13 接口 + VO/枚举）；
  - 列表页（客户/单号/类型/状态/渠道/接收时间 + 超期未转）、详情页（行级已转/未转、已生成系统单、转换/修正/版本/关闭/作废/重开）；
  - 录入/修正弹窗（主子单手工录入、附件、客户料号→内部物料对照选择、乐观锁）、匹配建议弹窗、拆转弹窗、版本快照/差异弹窗；
  - 双向跳转：原始单→`/sales/business/order?openId=`（列表自动开详情）；系统订单详情新增「来源原始单」区块回跳。
- 运行时：14 条测试单列表正常；超期筛选只剩 `TEST-OVERDUE-652109`；UI 录入 `TEST-FE-RAW-20261202-A`（映射 7218）→ 转换 5×8 得 `XSDD20261202000018`；拆转 0.5/1 得 `XSDD20261202000020`（部分转、剩余 0.5）；缺价被后端原文拦截且弹窗保留；版本 v2→v3 差异字段正确；原始单↔系统单双向跳转通过。
- 门禁：vue-tsc 30/23（无新增），raw 目录 eslint 0 error。

### 9.8 阶段 2 · MRP 验收（全部通过）

后端补记算例批次 **`MRP20261202000002`** 与四列期望：M-F-003 200/180/0/20、M-F-004 200/140/0/60、M-R-005 2/0/0/2。前端 UI + API 逐行核对一致；
改建议量 2→3 保存成功；M-F-004 转采购草稿成功回显 **`CGDD20261202000001`**（建议 status=1、bizNo 已写回）；M-R-005 作废后 status=2。
菜单 13535/13536 已落库：admin 侧栏「生产制造 → MRP运算 / MRP建议」可见，分别进入 `/production/mrp/run`、`/production/mrp/suggestion` 正常渲染，门禁闭合。

---

## 10. 下一批（2026-12-02 09:xx）· ⑩ 视觉改造 / 验证码 / 路由收口

- 接手 HEAD `7ea2e63`；基线 vue-tsc 30 条/23 组、eslint 8 文件/10 error/3 warning。
- 本批 commits：`341040a`（第⑩项）、`2a2bb8f`（待办计数微调）、`4a3bdda`（验证码）、`fe5863a`（路由收口）。

### 10.1 第⑩项 · 苹果式极简视觉改造（完成）

**主题层**：`apple-theme.scss` 集中定义 `--ap-*` 令牌（主色 #0071e3、四档低饱和状态色、页面底色 #f5f5f7、发丝线 #e5e5ea、卡片圆角 12px、字体栈、28px 标题、14px 正文/1.65 行高、24px 间距）；表格去竖线、1px 横线；标签统一低饱和浅底胶囊；侧栏毛玻璃 + 浅蓝圆角选中；登录页改为纯色浅灰背景 + 白卡片 + 32px 大标题 + 单色按钮。

**工作台**（`views/erp/home/index.vue` 重写）：
- 四卡：待发运（单/件）、待签收（单/件）、采购在途（件）、应收账款（元）；
- 近 14 天出货金额细线图；今日待办（由待发运/待签收/在途派生）；最近发运节点时间线；
- 库存预警因无既有聚合接口按口径隐藏；全部请求 `silentError`，无权限区块不调用不渲染。
- 数据核对：待发运 3 单/26 件、待签收 1 单/80 件、采购在途 330 件、应收 17,083.30 元，与接口重算逐项一致。
- 截图：`docs/assets/next-batch/workbench.png`、`sale-order.png`、`user-form-validation.png`。

**L132**：工作台按 `erp:sale-out:query` / `erp:sale-shipment:query` / `erp:purchase-order:query` 分块授权；`/index`（MES 首页）按 `mes:home:query` 停调统计接口并隐藏统计区。linjing 登录 `/index` 实测 **0 notification / 0 message**（无 403 toast）。

**全站抽查**：工作台、销售订单（筛选/分页）、采购订单、产品库存、MES 库存现有量、系统用户（分页/新增弹窗校验）均正常；无粗边框/错位。

**构建**：`pnpm build:local` 命中已知工具链 panic（签名：`compute_cross_chunk_links.rs:584`，`Symbol "easeInOutCubic" ... should belong to a chunk`），按约定记录、不修工具链，验收以 dev 模式完成。

### 10.2 第二项 · 风险触发式验证码（完成）

- `service.ts` 对 `1002000011` 不弹全局提示，`reject({code,msg})`；`LoginForm` 捕获后展示既有滑块，`@success` 带 `captchaVerification` 重试。
- 实测：admin 错误密码 1 次后正确登录 → 后端 1002000011 → 页面提示并弹滑块 → 滑块通过后重试（后端日志含真实 `captchaVerification`）→ 登录成功；随后成功登录清零基线，admin 直登无滑块。
- 未改后端与本地环境配置。

### 10.3 第三项 · 路由收口（完成，门禁五点全过）

- MRP/发票/原始订单菜单均已落库，admin 侧栏可见，`/production/mrp/run`、`/finance/invoice`、`/sales/raw/order` 均正常。
- 删除三处 DEV 路由；新增旧路径重定向（MRP 两条、发票、原始订单列表）；原始订单详情保留隐藏静态路由并改 `activeMenu=/sales/raw/order`、返回改 `/sales/raw/order`。
- 新增 `ROUTE_PATH` 常量并替换工作台/双向跳转字面量；`check-route-paths` 通过。
- 回归：旧路径 302 到新路径；销售订单 ↔ 原始单双向跳转正常；业务账号 linjing 侧栏无这三项（无授权），未做授权变更。

### 10.4 基线对账与收尾

- vue-tsc：**30 条 / 23 组**，无新增身份；eslint：**8 文件 / 10 error / 3 warning**，与基线一致。
- `node scripts/check-route-paths.mjs`：通过。
- 未完成/说明：库存预警无聚合接口未展示；原始订单详情为隐藏静态路由（详情非菜单）；AI/后端本批事项不在前端范围。

---

## 11. 下一批（2026-12-02 09:4x）· 工程三件 / tsc 清理 / 附件验证 / 发票往来方

- 接手 HEAD `5abb250`；基线 vue-tsc 30 条/23 组、eslint 8 文件/10 error/3 warning。
- commits：`32c27ca`（README）、`8ab4c57`（生产构建门禁）、`9bbfbfe`（tsc 清理）、`ecd9636`（发票往来方）。

### 11.1 ⑧二期工程三件（完成）
- `.bak`：4 个已在既有 `a56e267` 删除，本轮复核全仓 0 个、无引用。
- README：版本口径已与 package.json 一致；补充拓普项目说明、后端/启动/构建口径（无密钥口令）。
- 生产构建门禁：`scripts/check-prod-encrypt-env.mjs` 仅 `build:prod` 前置，默认占位密钥直接拦截（实测失败原因明确）；命令行覆盖非默认值后放行，随后遇已知 rolldown panic（记录签名，不修工具链）。

### 11.2 自研目录 vue-tsc 清理（完成）
- 修复 9 条 / 5 文件（仅类型）：`StockVO.productName`、HomeKpiCards 芯片类型、mes 首页 username/summary 初始值、IPQC queryParams.code、ReturnSalesForm `erpReturnNo/erpOutNo`。
- 结果：**30 → 21 条**（文件 17→12、身份组 23→16），无新增；剩余全部为范围外（layout 3、ai 10、oa 3、system 5）。
- eslint 8/10/3 不变；dev 冒烟工作台/销售订单/原始订单正常。

### 11.3 原始订单附件接口级验证（完成，零代码）
- 实体文件上传成功并返回 URL；`receive` 新建 `TEST-NEXT-20261202-ATTACH`（id=22）绑定 `fileUrl`；`get` 回显一致。
- 前端字段与上传地址一致，无代码改动。
- 边界如实区分：**接口级已验；UI 文件选择器点选仍未验**（IAB 不支持 file chooser）。

### 11.4 发票往来方改后端参数（完成）
- 后端契约 `counterpartyId`（party_id 等值）；前端改下拉选择并传参，删除页内过滤与提示。
- 验收：filter 特斯拉 6056，page1/page2 均只显示 6056（后端日志两次请求均带 `counterpartyId=6056`）；清空恢复全量 5 条。

### 11.5 收尾
- vue-tsc 21 条/16 组（无新增、只降）；eslint 8 文件/10 error/3 warning（不变）；`check-route-paths` 通过。
- 未完成/说明：附件 UI 点选未验；剩余 tsc 均为上游目录。

---

## 12. 超长批（2026-12-02 09:5x）· 全量视觉巡检 / eslint 清理 / 库存预警 / 无模型收口

- 接手 HEAD `404aa6b`；基线 vue-tsc 21 条/16 组、eslint 8 文件/10 error/3 warning。
- commits：`4cb18e8`（视觉巡检）、`e960821`（eslint）、`a0f0411`（库存预警）、`c6bdfe8`（无模型收口）。

### 12.1 第⑩项全量视觉巡检（完成）
- 覆盖 18 页并逐页截图（`docs/assets/marathon/`）：工作台、销售订单/出库/退货/退款、采购订单/入库、库存、发票、原始订单列表/详情、MRP 两页、发运单、MES 库存现有量/仓库设置、小普智询、登录页。
- 修正 3 类问题：① 全局实心危险/成功/警告按钮被中性白底覆盖（原始订单「作废」白字白底）→ 按令牌着色；② 上游 AI 会话列表粗灰滚动条 → 全局细化；③ MRP 运算时间 epoch → 格式化。
- 记录项：销售订单无打印入口（仅 TODO），无法抽查；MES 仓库设置在现数据下加载弹 4 个上游「取消默认仓」确认框，未改；发运单「运单号」label 换行未处理。
- 基线无新增。

### 12.2 eslint 自研存量清理（完成）
- 自研修复 5 处（HomeKpiCards×2、mes 首页×2、采购订单属性换行×1）。
- eslint **8/10/3 → 5/6/2**；自研部分清零，剩余均为上游/生成文件。

### 12.3 工作台库存预警接线（完成）
- 后端契约 `GET /mes/wm/material-stock/alert-list`（`mes:wm-material-stock:query`）已落盘；前端按权限渲染总数+清单+缺口，无权限不调用不渲染。
- admin 实测 5 项与接口一致；linjing 无权限落 `/index`，无该块、无 403 toast。
- commit `a0f0411`。

### 12.4 小普智询无模型状态（完成）
- 现状点击新建对话弹后端原文「聊天角色不存在」；改为静默该请求并提示「尚未完成初始化（未配置聊天角色/模型）…」，无会话发送文案同口径。
- 无模型状态页面可打开、无异常风暴；截图 `ai-chat-no-model.png`。

### 12.5 收尾
- vue-tsc **21 条/16 组**（无新增）、eslint **5 文件/6 error/2 warning**（自研清零）、`check-route-paths` 通过。
- 未做：打印预览（无入口）、MES 仓库设置上游确认框（只记录）。

---

## 13. 去品牌化批（2026-12-02 10:3x）

- 接手 HEAD `d718a53`；基线 vue-tsc 21 条/16 组、eslint 5 文件/6 error/2 warning。
- 目标：产品可见处不再出现脚手架品牌；程序标识符不动。

### 13.1 结果
- **系统标题/侧栏/页签**：`VITE_APP_TITLE=拓普ERP`，`index.html` SEO 文案同步；页签为「拓普ERP - 页面」。
- **登录页**：主标题改为「平湖拓普特种织物 ERP 管理系统」，页脚「平湖拓普特种织物有限公司」。
- **全局页脚**：固定公司名（不再复用应用标题）。
- **README**：整体重写为拓普ERP 项目说明，移除上游宣传/演示地址/架构图。
- **展示文案与注释**：`Home/Index.vue` 项目展示改中性名称；bpmn/DiyEditor/FormCreate/Pagination/Search/tagsView 等注释中的品牌链接改「内部记录（略）」；控制台提示改为「后端标准返回」。
- **资源**：删除无引用上游吉祥物/架构图（`public/logo.gif`、`logo.png`、`avatar.jpg`、`.image/common` 4 图）；默认头像替换为中性灰蓝人形；DiyEditor 默认供应商图片 URL 置空。
- **包标识**：`package.json` name → `tuopu-ui`，仓库/issue/homepage 指向本项目；`pnpm install --frozen-lockfile` 通过。

### 13.2 豁免清单
1. `.vscode/settings.json` 拼写词典 1 处：编辑器配置，非产品界面。
2. `doc.iocoder.cn` 文档链接（194 文件/216 处，均在 DocAlert 内）：供应商文档 URL，非本次关键词；`.env` 的 `VITE_APP_DOCALERT_ENABLE=false` 使其运行时不渲染，未做批量改写。
3. `LICENSE` 按红线保留（无品牌词）。
4. 程序标识符：目录/变量/组件/类名/接口/字典/权限/依赖均未改；全仓命名已无 brand。

### 13.3 验证
- 关键词 grep（排除 node_modules/.git/dist）：展示层 0，仅 `.vscode` 词典 1 处豁免。
- 截图 `docs/assets/debrand/`：`login.png`、`home.png`、`workbench.png`、`list-footer.png`。
- 8 个主要路由冒烟：无品牌文本、无破损图片、页签正确；登录与菜单可达。
- 基线：vue-tsc 21 条/16 组、eslint 5 文件/6 error/2 warning，均无新增。

### 13.4 遗留
- 品牌词已清零；`doc.iocoder.cn` 作为禁用态文档链接保留在代码中（不渲染），如需彻底移除可后续批量删除 DocAlert。

---

## 14. 上传清单（超长批收口）

### 14.1 盘点结论
- `git status --porcelain`：**空**；`git diff --stat` / `git diff --cached --stat`：无输出。
- 无未提交、无暂存的成果文件；`.env.local` 未跟踪且未提交。
- 截图证据已全部随超长批 commits 入库：`docs/assets/marathon/`（24 张）、`docs/assets/debrand/`（4 张，去品牌批）。
- 最终 HEAD：本地与 `origin/main` 完全一致（即包含本清单的收口 commit；其父为 `2cdc266`）。

### 14.2 自 404aa6b 以来的 commit（按时间顺序）
| # | commit | 一行摘要 | 归属 |
|---|---|---|---|
| 1 | `4cb18e8` | 第⑩项全量视觉巡检修正（语义按钮/滚动条/MRP 时间/原始单按钮） | 超长批 · 阶段一 |
| 2 | `e960821` | 清理自研页面 eslint 存量（自研部分清零） | 超长批 · 阶段二 |
| 3 | `c6bdfe8` | 小普智询无模型状态友好提示（静默后端原文） | 超长批 · 阶段四 |
| 4 | `a0f0411` | 工作台库存预警接线（权限门禁） | 超长批 · 阶段三 |
| 5 | `d718a53` | 超长批进度与总报告（巡检/eslint/库存预警/无模型） | 超长批 · 文档 |
| 6 | `e1a6c28` | 展示层去品牌化（拓普ERP/公司页脚/资源与文档清理） | 其他（后续去品牌批） |
| 7 | `2cdc266` | 去品牌化记录改为中性表述 | 其他（后续去品牌批） |
| 8 | 本次收口 docs commit | 上传清单（本节） | 超长批 · 收口 |

### 14.3 超长批四阶段 disposition
| 阶段 | 结论 | 证据 |
|---|---|---|
| 一 · 全量视觉巡检 | **完成**（18 页全覆盖；修正 3 类、记录 3 项） | `docs/assets/marathon/` 24 张；进度「超长批 · 超长 1」逐页表；报告 §12.1 |
| 二 · eslint 自研清理 | **完成**（自研清零） | report §12.2；eslint 8/10/3 → 5/6/2 |
| 三 · 工作台库存预警 | **完成**（门禁通过） | 后端契约 `dd07ebb6`；`workbench-stock-alert.png`；报告 §12.3 |
| 四 · 小普智询无模型 | **完成** | `ai-chat-no-model.png`；报告 §12.4 |

### 14.4 基线数字（最终 vs 收尾批结项）
| 工具 | 收尾批结项 | 本次最终 | 结论 |
|---|---|---|---|
| vue-tsc | 21 条 / 16 组 | **21 条 / 16 组** | 持平，无新增 |
| eslint | 8 文件 / 10 error / 3 warning | **5 文件 / 6 error / 2 warning** | 下降，自研部分清零 |

- 运行状态：dev `:80` HTTP 200（PID 31704）；`pnpm install --frozen-lockfile` 通过。
- 剩余 eslint 均为上游/生成文件（layout 3、AI chat 3、auto-imports/MessageList 2 warning）。

### 14.5 未提交 / 搁置 / 待主审
- **未提交或搁置文件：无。**
- 记录项（均已在报告登记，未改动）：
  1. 销售订单无打印入口（源码仅 TODO），打印预览无法抽查；
  2. MES 仓库设置在现数据下加载弹 4 个上游「取消默认仓」确认框；
  3. `doc.iocoder.cn` 文档链接保留在代码但 `VITE_APP_DOCALERT_ENABLE=false` 不渲染（去品牌批豁免）；
  4. 发运单「运单号」label 在窄列下换行。
- 待主审/用户：AI 控制台填写真实密钥并创建模型后，验证小普智询真实问答与知识库建库。

---

## 15. 收尾小批（2026-12-02 11:3x）

- 接手 HEAD `1ff40c7`；基线 21 条/16 组、5 文件/6 error/2 warning。

### 15.1 发运单「运单号」列（完成）
- 固定列宽 160 + 表头/内容 nowrap + ellipsis + 悬停 tooltip/title；其余列不变。
- 截图：`docs/assets/closing2/waybill-before.png` / `waybill-after.png`。
- commit `3115918`。

### 15.2 销售订单打印（完成）
- 详情底部新增「打 印」，沿用 `erp:sale-order:query`，无新权限/菜单。
- 独立打印预览组件（弹窗）+ `@media print` 黑白 A4 样式；内容含抬头、单号/日期/客户/状态、明细（物料/数量/单价/金额）、合计（含税）、备注。
- 修正详情接口无客户名/行金额的问题：客户名走客户精简列表映射，行金额按数量×单价。
- 截图：`sale-order-print.png`（明细 100.00、合计 113.00，与详情一致）、`sale-order-detail-normal.png`（普通详情无打印样式污染）。
- commit `e99442a`。

### 15.3 门禁
- vue-tsc 21 条/16 组；eslint 5 文件/6 error/2 warning，均无新增。
- 待主审：原生打印对话框未做自动化截图（`window.print` 已接线）；打印 A4 分页仅按 CSS 规则实现，多明细分页未造数验证。

# 前端按键修复批（进度）

- 项目：E:\xm\tuopu-ui（main）
- 基线 HEAD：`4951bf3`
- 门禁基线：vue-tsc 21 条 / 16 组；eslint 5 文件 / 6 error / 2 warning
- 硬约束：不改账号密码、不动后端代码、不动租户 100。

## 阶段 0 · 勘察

- 已确认基线工作区干净。
- 任务一现状：`src/views/mes/wm/returnvendor/index.vue` 门控 `mes:wm-return-vendor:update-status`。
- 任务二现状：`src/views/system/payroll/index.vue` 三处 `system:hr-payroll:review`，待区分发放键。
- 任务三：`src/views/erp/stock/warehouse/index.vue`、`src/views/erp/finance/account/index.vue` 的默认开关无门控。
- 后端权限串已读取 MRP（generate/query/update/convert）、RawOrder（create/update/query/convert/close/void/open）、Invoice（create/update/query）。
- 后续逐项补录对照表与验证结果。

## 阶段 1 · 修改完成

- 任务一：`mes:wm-return-vendor:update-status` → `mes:wm-return-vendor:finish`；全仓 update-status 类串 13 个均有后端注解，无其他自造串。
- 任务二：薪酬「确认发放」`review` → `pay`；复核通过/驳回保持 `review`。
- 任务三：仓库默认开关 `erp:warehouse:update`、结算账户默认开关 `erp:account:update`。
- 任务四：删除库存台账 `stock/stock` 与库存流水 `stock/record` 的死「新增」按钮及 `formRef/openForm`（两页无表单组件）。
- 任务五：原始订单列表/详情、MRP run/suggestion/转换弹窗、发票列表/开票进度/蓝红登记弹窗按后端注解补门控。
- 任务六：wm 5 个表单「提交」、qc 4 个表单「完成」按后端注解补门控（比任务描述多发现 2 个 wm 同型）。
- 任务七：通义 CHAT 移除 qwen3.8-flash；新增 OpenAI CHAT `deepseek-v4.1-flash`、`qwen3.8-flash`。

## 阶段 2 · 验收与门禁

- 模型预置 UI 实测：OpenAI CHAT = [deepseek-v4.1-flash, qwen3.8-flash]；通义 CHAT = [qwen4-max, qwen3.7-plus]。
- 任务一/二动态验收受角色数据限制：
  - DB 查询 `mes:wm-return-vendor:finish` 无任何角色持有（含 wangfang 的 wh_staff）；wangfang 权限列表只有 update/query/create，修复后按钮按设计不可见。
  - DB 查询 `system:hr-payroll:review/pay` 仅 super_admin 持有；linjing（fin_accountant）、zhouhui（fin_manager）均无复核/发放权限，无法构造 review-only 会话。
  - 未自行修改角色/菜单/账号。
- vue-tsc：21 条 / 16 组（无新增）。
- eslint：5 文件 / 6 error / 2 warning（无新增）。
- 待办：报告、提交、推送。

## 小修批 2（L189/L187/L186/L188）

- 基线 HEAD `b55229a`（按键批）；门禁沿用 21/16、5/6/2。
- L189：工作台 `loadData` 改 `Promise.allSettled`，逐源错误标记；模拟采购接口失败验证：采购卡「—/数据加载失败」，待发运/待签收/应收卡正常，console.warn 记录；截图 `docs/assets/polish2/l189-partial-failure.png`。
- L187：销售/采购退货明细数量补 `:max=已出库/入库-已退货`、`:rules` 校验、输入超限提示；销售实测输入 9（可退 6）提示并 blur 钳制 6；采购 max=6；截图 `l187-sale-return*.png`、`l187-purchase-return.png`。
- L186：MES 采购入库 status 筛选后端支持，已落地并联调 `status=4`；发运 createTime 后端 VO 有字段但运行时 400（LocalDateTime[] 转换失败，既有 purchase-order orderTime 同样），未上线半成品，待后端修日期数组绑定。
- L188：发票往来方按 invoiceType 联动（销项客户/进项供应商），未选类型禁用；请求 `invoiceType=1&counterpartyId=6056` 联调通过。
- 门禁：tsc 21 条 / 16 组；eslint 5 文件 / 6 error / 2 warning；改动文件 0/0。

## 小修批 3（L185/B4/B6）

- 基线 HEAD `03f2cd6`。
- L185：全量扫 `src/views` 列表状态列，未发现裸数字；MES wm 盘点/调拨/出入库等状态列均已用 `dict-tag`/`el-tag`/`el-switch`，无需改动。
- B4：发货通知详情未发现手写格式化；同型手写 `formatDeliveryDate` 位于原始订单表单（数组/slice 手工拼接），已改用 `formatRawOrderDate` 既有工具。
- B6：全仓未找到出/入库详情可门控的「打印」按钮；ERP stock in/out/check/move 仅 TODO 注释，MES PrinterLabel 为前端占位且后端无打印接口，未自造权限串。
- 门禁复跑：tsc 21/16、eslint 5/6/2。

## 微批：发运创建时间筛选（L186 收尾）

- 基线 HEAD `9c568e3`；后端源码 HEAD `a1c24ad5`（L196）。
- 用户 48082 进程启动于 19:32，早于新 jar 21:42，仍为旧包；未重启用户进程，改用同 jar local profile 的临时实例 48083 验证，验后已停止。
- 前端：`SaleShipmentPageReqVO` 增 `createTime?: string[]`；查询区补「创建时间」daterange（`YYYY-MM-DD HH:mm:ss`，`!w-240px`）；`queryParams.createTime` 初始 undefined；重置清空、分页复用 queryParams。
- 联调（临时 48083，UI 请求经 XHR 重定向）：
  - 范围内 `2026-12-02 00:00:00 ~ 2026-12-02 23:59:59` → total 1（FY20261202000001）。
  - 范围外 `2020-01-01 ~ 2020-01-02` → total 0。
- 门禁：tsc 21/16、eslint 5/6/2。

## 侧栏 F++ 定版落地

- 基线 HEAD `576d58c`。
- 宽度：`--left-menu-max-width: 264px`；`.ap-sidebar` 半透明底 `rgba(248,248,250,.9)` + blur + 发丝右边框 + `overflow-x:hidden`。
- 滚动：根 `display:flex/overflow:hidden`；搜索框与 Logo 固定，`v-menu__scroll` 仅纵向滚动；`scrollbar` 横向条隐藏；实测 sb/scrollWidth=264。
- 层级：`useRenderMenuItem` 输出 `v-menu__item--level-1/2/3`；1 级 36px/15px/700/#1d1d1f，2 级 32px/13.5px/600/#1d1d1f/缩进36，3 级 31px/13px/400/#3a3a3c/缩进50 + 左侧发丝引导线；子菜单 inline 展开，箭头展开转 90°。
- 选中：叶子 pill `rgba(47,109,246,.12)` + `#2f6df6` + 600，无左竖条；一级叶子同口径。
- 搜索：Logo 下方搜索框，纯前端过滤菜单树，命中项+祖先链；搜索态 `v-menu--searching` 强制展开过滤树（规避 ElMenu 注册时序），无匹配「无匹配菜单」；清空恢复搜索前展开/选中；折叠时退出搜索。
- 验收：办公→流程中心→待办任务（截图 office-3level）、搜索发票（search-invoice）、手风琴（accordion，仅采购管理展开）、刷新祖先链（refresh-ancestors）、折叠图标栏（collapsed）；均无横向滚动。
- 门禁：tsc 21/16、eslint 5/6/2。

## 侧栏响应式尺寸阶梯（F++ 样式不变）

- 基线 HEAD `143d056`。
- 尺寸全部收为 `.ap-sidebar` CSS 变量 + clamp：
  - 宽 `clamp(264px, calc(144px + 7.5vw), 360px)`
  - L1 字号/行高 `clamp(15px, calc(11px + .21vw), 17.5px)` / `clamp(36px, calc(24px + .75vw), 46px)`
  - L2 字号/行高/缩进 `clamp(13.5px, calc(10.5px + .16vw), 15.5px)` / `clamp(32px, calc(23px + .55vw), 38px)` / `clamp(36px, calc(20px + .85vw), 48px)`
  - L3 字号/行高 `clamp(13px, calc(10px + .16vw), 15px)` / `clamp(31px, calc(22px + .5vw), 36px)`；缩进 = L2 缩进 + 14，引导线 = L2 缩进
  - icon `clamp(17px, calc(13px + .18vw), 19px)`；搜索字号 `clamp(13px, calc(9px + .2vw), 15px)`；Logo 标题 `clamp(15px, calc(11px + .22vw), 18px)`
- 右边框改 inset box-shadow，宽度精确；实测 1500/2000/2800 offsetWidth = 264/294/354，冻结尺寸见报告。
- 2800 搜索「发票」仍只显示财务管理→发票管理；折叠 2800 offsetWidth 64。
- 门禁：tsc 21/16、eslint 5/6/2。

## 打印中心补齐批（采购/出库/入库/发运 + 库存标签）

- 基线 HEAD `ae7e180`；后端未改，沿用 48082 旧包（本批为纯前端打印）；未触碰租户 100、未改任何账号密码。
- 新增通用打印 `src/views/erp/components/print/ErpDocumentPrintDialog.vue`：复用 L148 销售订单打印口径（thead `table-header-group` 跨页重复、tfoot `table-row-group` 仅末页、`tr` 不跨页、A4 12mm、body 打印隔离）。
- 新增库存标签 `src/views/erp/components/print/ErpStockLabelDialog.vue`：`@page 100mm×60mm margin 4mm`，打印 sheet 90×50mm（加 `!important` 覆盖 scoped 屏幕尺寸），一页一签。
- 接入：采购订单 `PurchaseOrderForm`、销售出库 `SaleOutForm`、采购入库 `PurchaseInForm`、销售发运 `shipment/index`；库存列表 `stock/stock/index` 增「标签」操作（`erp:stock:query`）。详情页打印按钮均带 query 权限。
- 采购订单打印 meta/明细取当前详情字段；发运单隐藏单价/金额列（`showAmount:false`），显示状态/配送方式字典标签。
- 证据 `docs/assets/print-center/`：
  - 四单据预览截图 + PDF：`purchase-order-*`、`sale-out-*`、`purchase-in-*`、`shipment-*`。
  - 采购订单 40 行 → PDF 2 页；第 2 页重复公司头/单据信息/表头，行 30 起连续无半行截断，合计/备注/制单/打印时间仅在末页。
  - 标签 `label-preview.png` + `label-100x60.pdf`；PDF 1 页，282.96×169.92pt（≈99.8×59.9mm），名称 2 行完整、条码占位框与编码不溢出。
- 长名数据：产品 7233，名称 39 个中文字符「超长物料名称阻燃复合涤纶无纺布宽幅卷材专用测试物料高温耐腐蚀工业滤材定制加厚型」，条码 `TEST-PRINT-LONG`，规格「宽幅 3200mm 阻燃复合」，备注 TEST-PRINT。
  - 销售订单 15089（XSDD20261202000035）与采购订单 11065（CGDD20261202000004）打印均为 2 行换行、完整无省略、名称列未撑爆。
- 测试数据（DB 造数，仅测试环境）：采购订单 11065、销售订单 15089、销售出库 15608、采购入库 13042、发运单 19、库存行 product 7233/原料仓；均非租户 100。
- 门禁：vue-tsc 21 条 / 16 组（与基线一致，改动文件 0）；eslint 5 文件 / 6 error / 2 warning（与基线一致，改动文件 0）；新增打印组件 stylelint 0。
- 证据与提交待推送。


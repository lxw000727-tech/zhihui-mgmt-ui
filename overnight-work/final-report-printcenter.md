# 打印中心补齐批 最终报告

日期：2026-12-03
仓库：`E:\xm\tuopu-ui`（main）
基线 HEAD：`ae7e180`
功能/证据提交：`3d62547`（`feat(erp): 补齐采购/出库/入库/发运单与库存标签打印`）

## 一、交付范围

按要求为四类单据增加浏览器打印，并新增库存标签打印；销售订单打印（L148）仅复测，不改其组件与打印口径。

| 单据 | 实际页面 | 入口 | 证据 |
| --- | --- | --- | --- |
| 采购订单 | `purchase/order` 详情 | 详情底部「打 印」（`erp:purchase-order:query`） | `purchase-order-preview.png` / `purchase-order.pdf` |
| 销售出库单 | `warehouse/outbound/out`（销售出库）详情 | 详情底部「打 印」（`erp:sale-out:query`） | `sale-out-preview.png` / `sale-out.pdf` |
| 采购入库单 | `warehouse/inbound/in`（采购入库）详情 | 详情底部「打 印」（`erp:purchase-in:query`） | `purchase-in-preview.png` / `purchase-in.pdf` |
| 销售发运单 | `sales/business/shipment` 详情 | 详情底部「打 印」（`erp:sale-shipment:query`） | `shipment-preview.png` / `shipment.pdf` |
| 库存标签 | `warehouse/query/stock` 产品库存 | 行操作「标签」（`erp:stock:query`） | `label-preview.png` / `label-100x60.pdf` |

说明：菜单里的「其它出库/其它入库」路径实际落到上述销售出库/采购入库页面，因此按真实可见页面接入；未额外改「其它出/入库」表单。

## 二、实现方式

- 新增 `src/views/erp/components/print/ErpDocumentPrintDialog.vue`（通用单据打印预览）：
  - 沿用 L148 销售订单打印口径：`thead { display: table-header-group }` 跨页重复公司名/单据名/单据信息/列头；`tfoot { display: table-row-group }` 合计只出现在末页；`tr { break-inside: avoid }` 行不跨页；`@page A4 portrait; margin: 12mm`。
  - 打印隔离：`body > *:not(.el-overlay){display:none}`，仅保留包含 `.erp-print-sheet` 的 overlay；隐藏弹窗头/脚，`com-dialog` body padding 归零。
  - 列：序号/物料名称/数量/单价/金额；发运单传 `showAmount:false`，只打印序号/名称/数量。
- 新增 `src/views/erp/components/print/ErpStockLabelDialog.vue`（库存标签）：
  - 预览 100mm×60mm；打印 `@page { size:100mm 60mm; margin:4mm }`，sheet 90×50mm。
  - 内容：物料名称（最多 2 行，完整不省略）、规格、仓库、数量+单位、虚线条码占位框 + 条码文字。
  - 打印 sheet 尺寸加 `!important`，覆盖 scoped 屏幕样式（`.erp-label-sheet[data-v-*]` 特异性更高，否则 60mm 高会溢出到第 2 页）。
- 接入四个详情表单，字段均取当前详情页；状态/配送方式用 `DICT_TYPE` 字典标签；金额缺省时按数量×单价兜底。

## 三、验收结果

### 3.1 四单据预览与 PDF

均通过真实页面打开详情 → 点击「打 印」→ 打印预览截图，并用 headless Chrome `Page.printToPDF`（打印媒体）生成 PDF：

- `purchase-order.pdf`：A4，2 页。
- `sale-out.pdf`：A4，1 页。
- `purchase-in.pdf`：A4，1 页。
- `shipment.pdf`：A4，1 页（无单价/金额列）。

### 3.2 ≥30 行跨页（采购订单 40 行）

单据：采购订单 id `11065`，单号 `CGDD20261202000004`，40 行、合计数量 125、合计金额 2999.64。

- 第 1 页：公司名、采购订单、单号/时间/供应商/状态、列头 + 第 1~29 行。
- 第 2 页：**重复**公司名、采购订单、单号/时间/供应商/状态、列头；第 30~40 行连续；第 30 行完整起始，无半行截断。
- 「合计 125 / 2999.64」、备注、制单、打印时间**仅在末页**；第 1 页无合计。
- 交叉验证：`pdftotext` 第 1 页无「合计」，第 2 页尾部含「合计/125/2999.64/备注/制单/打印时间」。

### 3.3 长物料名（销售订单复测 + 新单据）

测试数据：产品 id `7233`，名称 39 个中文字符：

> 超长物料名称阻燃复合涤纶无纺布宽幅卷材专用测试物料高温耐腐蚀工业滤材定制加厚型

条码 `TEST-PRINT-LONG`，规格「宽幅 3200mm 阻燃复合」，备注 `TEST-PRINT`。

- 销售订单 id `15089`（`XSDD20261202000035`）：名称 2 行换行，末字完整，无省略号，数量/单价/金额列宽不变。
- 采购订单 id `11065`（`CGDD20261202000004`）第 2 行：名称 2 行换行，行高自适应，未撑爆名称列，后续行对齐正常。
- 库存标签：同一名称在 100×60mm 标签内 2 行完整显示，无溢出。

### 3.4 库存标签

- PDF 页数 1；页面尺寸 282.96×169.92pt ≈ 99.8×59.9mm（100×60mm）。
- 名称 2 行、规格/仓库/数量单行、条码占位框与 `TEST-PRINT-LONG` 均在框内；无第二页、无内容裁切。
- 标签来源：产品库存行 product `7233`、仓库「原料仓」、数量 12 千克。

## 四、测试数据（仅测试环境）

通过 SQL 造数/修正，未改后端代码：

- 产品 `7233`（长名 + TEST-PRINT 备注）。
- 采购订单 `11065`（40 行，含长名行）。
- 销售订单 `15089`（长名 1 行）。
- 销售出库 `15608`、采购入库 `13042`、发运单 `19`（打印样例）。
- 未使用租户 100；未修改任何账号密码。

## 五、门禁对比

| 检查 | 基线 | 本批 | 改动文件新增 |
| --- | --- | --- | --- |
| `pnpm ts:check` | 21 error / 16 组 | 21 error / 16 组 | 0 |
| `pnpm lint:eslint:check` | 5 文件 / 6 error / 2 warning | 5 文件 / 6 error / 2 warning | 0 |
| `stylelint`（新增打印组件） | — | 0 | 0 |

- 改动文件已跑 Prettier；新增组件的 `page-break-inside`、`word-break: break-word` 等弃用写法已按 stylelint 规则改为 `break-inside` / `overflow-wrap`，不改变打印效果。
- 未执行全量 stylelint（仓库既有历史告警不在本批范围）。

## 六、改动文件

新增：

- `src/views/erp/components/print/ErpDocumentPrintDialog.vue`
- `src/views/erp/components/print/ErpStockLabelDialog.vue`
- `docs/assets/print-center/`（6 张预览 PNG + 6 份 PDF）

修改：

- `src/views/erp/purchase/order/PurchaseOrderForm.vue`
- `src/views/erp/sale/out/SaleOutForm.vue`
- `src/views/erp/purchase/in/PurchaseInForm.vue`
- `src/views/erp/sale/shipment/index.vue`
- `src/views/erp/stock/stock/index.vue`
- `overnight-work/progress-frontend.md`

## 七、环境与说明

- 前端 dev：`http://localhost/`（80）。
- 后端沿用用户实例 `48082`（旧 jar）。本批为纯前端打印，不依赖新后端接口。
- 旧包下详情页「开票进度」请求会返回 500 并弹「服务器错误」；该提示与打印无关，已在截图前清理，PDF 打印隔离不受影响。
- 未修改后端、未重启用户后端进程、未改租户 100、未改账号密码。

## 八、提交与推送

- 功能/证据提交：`3d62547`
- 本报告提交后推送 main；最终 HEAD 与推送结果见交付回复。
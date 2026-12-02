# 前端小修批 3 最终报告（L185/B4/B6）

- 项目：E:\xm\tuopu-ui（main）
- 开工 HEAD：`03f2cd6`
- 代码 commit：`73a0409`
- 未改后端代码、账号密码、租户 100。

## 一、L185 列表状态裸数字（扫描确认：无需改动）

- 全量扫描 `src/views/**/*.vue` 的 `el-table-column` 状态列：
  - 所有业务状态列已使用 `dict-tag` / `el-tag` / `el-switch`；
  - 未发现 `{{ scope.row.status }}` 或 `prop="status"` 直接输出裸数字的列。
- 目标页面抽查：
  - MES 采购入库：状态列 `已完成 / 草稿`（截图 `docs/assets/polish2/l185-itemreceipt.png`）。
  - 销售退货（MES）：状态列 `已完成`（截图 `docs/assets/polish2/l185-returnsales.png`）。
  - 盘点任务/转移调拨/产品出入库等 `src/views/mes/wm/**` 均已使用对应字典（`MES_WM_*_STATUS`）。
- ERP stock 入库/出库/盘点/调拨页也已是 `DICT_TYPE.ERP_AUDIT_STATUS`。
- 例外（非状态数字）：`infra/apiAccessLog` 的「操作结果」列展示“成功/失败”，不是 status 裸数字；未动。
- 结论：**已确认现状已符合字典标签口径，本项无源码改动**（可能在此前批次已收口）。

## 二、B4 发货通知单详情时间格式化

- 检查 `src/views/mes/wm/salesnotice/SalesNoticeForm.vue`（发货通知单详情/编辑弹窗）：
  - 发货日期使用 `el-date-picker` + `value-format="x"`，无手写字符串拼接/截断；详情只读显示由组件格式化。
- 同类手写格式化扫描：
  - 发现 `src/views/erp/raw/order/components/RawOrderFormDialog.vue` 的 `formatDeliveryDate` 手写处理 `[year, month, day]` + `String(value).slice(0,10)`。
  - 已改为调用项目既有 `formatRawOrderDate`（`src/api/erp/raw/order/index.ts` 导出，统一处理 LocalDate 数组/字符串），保留空值 `undefined`。
- 其它自建页面（原始订单详情、MRP run、发票、发货通知选择弹窗）均使用 `formatDate` / `formatDate2` / `formatInvoiceDate` 等既有工具，无新增手写格式化。
- 结论：**已落地**；发货通知详情未发现手写项，同型手写已对齐。

## 三、B6 出/入库详情打印按钮门控

只读核对结果：
- ERP `stock/in`、`stock/out`、`stock/check`、`stock/move` 详情：仅有 `// TODO ... 支持打印` 注释，**没有打印按钮**可加门控。
- MES `itemreceipt/ItemReceiptDetailList.vue`、`productissue/ProductIssueDetailList.vue`：仅有 `<!-- TODO 标签打印 -->` 注释，**没有按钮**。
- MES `PrinterLabel.vue`：是「标签打印」占位组件，点击只提示“暂未实现”，不调用后端；后端 MES/ERP controller 中也**没有 print 接口**或对应 `@PreAuthorize` 串。
- 未自造权限串，未改后端。
- 结论：**待后端/主审**。若后续补打印接口，请同时给出接口路径与权限串；前端再给对应按钮补 `v-hasPermi`。

## 四、门禁

| 项目 | 基线 | 本批 |
|---|---|---|
| vue-tsc | 21 条 / 16 组 | **21 条 / 16 组**（无新增） |
| eslint 全量 | 5 文件 / 6 error / 2 warning | **5 文件 / 6 error / 2 warning** |
| 改动文件 eslint | — | **0 error / 0 warning** |

## 五、改动文件与提交

源码：
- `src/views/erp/raw/order/components/RawOrderFormDialog.vue`（B4 同型手写格式化对齐）

证据：
- `docs/assets/polish2/l185-itemreceipt.png`
- `docs/assets/polish2/l185-returnsales.png`

文档：
- `overnight-work/progress-frontend.md`
- `overnight-work/final-report-polish3.md`

- 代码 commit：`73a0409 fix(ui): 原始订单日期格式化对齐全局工具`
- 本报告随后提交；推送后回报最终 HEAD。

## 六、结论汇总

| 任务 | 结论 |
|---|---|
| L185 | 已确认无需改（目标列表均已字典标签；0 处裸数字） |
| B4 | 已落地（发货通知详情无手写项；同型原始订单格式化改用全局工具） |
| B6 | 待后端（无打印按钮/打印接口，未自造权限串） |
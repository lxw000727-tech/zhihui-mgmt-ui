# 前端收尾批 · 卫生清理 + README + L148 打印分页（最终报告）

- 项目：E:\xm\tuopu-ui（main）
- 接手 HEAD：`f35361e`
- 完成日期：2026-12-02
- 范围：仅前端；未改后端、未动 E:\xm\yudao-ui-admin-vue3。
- 落盘：仓库根 `overnight-work/`（仓库无 `out/`）。

## 一、逐项结论

### 任务一：.bak 残留清理（本批核验：已满足，无新 commit）

实测（本批执行）：
- `git ls-files '*.bak*'` → **0 条**。
- 全仓查找（排除 node_modules/.git）`*.bak*` → **0 条**。
- 全仓 grep `team.ts.bak / shift/index.ts.bak / machinery.ts.bak / subject.ts.bak / remaining.ts.bak_topu` → 无引用。

历史提交 `a56e267` 已删除 4 个 `src/api/mes` 下的 .bak：
- `src/api/mes/cal/plan/team.ts.bak`
- `src/api/mes/cal/shift/index.ts.bak`
- `src/api/mes/dv/checkplan/machinery.ts.bak`
- `src/api/mes/dv/checkplan/subject.ts.bak`

`src/utils/remaining.ts.bak_topu`：当前不存在、未被 git 跟踪，历史中未查到独立增删记录。以 `git ls-files` 实测为准，本项无新增/遗漏文件。

结论：无需再删，本项无新 commit（历史 commit `a56e267`）。

### 任务二：README 版本表（本批核验：已满足，无新 commit）

README 技术栈表与 package.json 实测逐项一致：

| 依赖 | README | package.json |
|---|---|---|
| Vue | 3.5.34 | 3.5.34 |
| Vite | 8.1.4 | 8.1.4 |
| Element Plus | 2.13.7 | 2.13.7 |
| TypeScript | 6.0.3 | 6.0.3 |
| Pinia | 3.0.4 | 3.0.4 |
| Vue Router | 5.0.6 | 5.0.6 |
| UnoCSS | 66.6.8 | 66.6.8 |

结论：无需再改，本项无新 commit（历史 commit `a56e267`）。

### 任务三：L148 销售订单打印多明细分页（完成）

测试数据：
- 订单 id：`15087`
- 单号：`XSDD20261202000033`
- 客户：特斯拉（上海）有限公司
- 明细：40 行；含 3 × 12345.67 的大金额行；订单备注为分页测试说明。
- 合计：数量 120；含税金额 **45182.07**（接口 totalPrice；详情页一致）。
- 后端 HEAD：`59df9f88`（fix(erp): L151 销售退货超退并发加固）。
- 测试期间后端重启，48082 短暂不可用；等待恢复 200 后继续，未停批。

环境：A4 纵向、缩放 100%、CSS `@page margin:12mm`、默认页眉页脚关闭；用 Chrome 打印管线生成 PDF（与浏览器打印预览同引擎），再转 130dpi PNG 核对。

缺陷与修正（仅打印展示层）：
1. 原 `@media print` 只 `visibility:hidden` 隐藏应用，隐藏内容仍占排版，40 行订单被裁成 1 页且第 31 行起丢失。
   - 改为打印态 `display:none` 隐藏 `#app` 与其他浮层，仅保留含单据的 overlay；放开 html/body 高度与 overflow。
2. Dialog 封装 `.com-dialog .el-dialog__body` 带 `padding:15px !important`，导致首页内容整体右/下偏 20px（130dpi），末页无此偏移。
   - 以同权重覆盖为 `padding:0 !important`。
3. 公司抬头/订单信息在表格外，第 2 页不重复。
   - 移入 `thead` 的 `colspan=5` 标题行，与列头一起 `table-header-group` 按页重复。
4. `tfoot` 默认 `table-footer-group` 可能每页重复。
   - 改为 `table-row-group`，合计只保留在表格末尾/末页。
5. 行分页保护：`tr { break-inside: avoid }`；单元格 `word-break: break-word`。

四项判据结论：
1. **表头重复：通过。** 第 2 页公司抬头、订单信息、列头完整重复；列数/列宽/对齐与首页一致（page-1/page-2 表格左右边界 61/1013 与 60/1013，列线一致）。
2. **行不截断：通过（长文本换行未触发行内场景）。** 第 1 页结束于第 29 行，第 2 页从第 30 行开始，无中间断行，末行完整。现存 16 个物料名最长 14 字符；尝试在 create/update 中覆盖超长 productName，后端按 productId 快照物料名而忽略；未创建新物料，故本轮未触发长物料名换行，已加 `word-break:break-word` 兜底。
3. **边距：通过。** page-1/page-2 上边距均 65px（130dpi），左右边界一致；@page 12mm 对所有页生效。末页内容提前结束属自然留白，不是边距不一致。
4. **合计口径：通过。** 末页合计 120 / 45182.07，与详情页合计、接口 totalPrice 一致；整份 PDF 中“合计（含税金额）”仅出现 1 次，未每页重复。

截图/证据（`docs/assets/l148/`）：
- `page-1.png`：首页（40 行中的 1-29 行）。
- `page-2.png`：末页（30-40 行 + 合计 + 备注/制单）。
- `detail-top.png` / `detail-bottom.png`：详情页顶部与合计行（120 / 45182.07）。
- `print-preview-screen.png`：打印预览界面。
- `l148-order-15087-print.pdf`：2 页 PDF 原件。

commit：`4c61031 fix(erp): 销售订单打印多页表头重复与分页收口`

## 二、门禁

| 项目 | 基线 | 本批完成 |
|---|---|---|
| vue-tsc | 21 条 / 16 组 | **21 条 / 16 组**（同集合，无新增） |
| eslint | 5 文件 / 6 error / 2 warning | **5 文件 / 6 error / 2 warning**（无新增） |
| eslint 自研新增 | 0 | **0** |

## 三、提交与状态

- 任务一：历史 commit `a56e267`（本批核验通过，无新 commit）
- 任务二：历史 commit `a56e267`（本批核验通过，无新 commit）
- 任务三：`4c61031`
- 本报告随后单独提交；代码最终 HEAD `4c61031`，推送后以远端 HEAD 为准。
- `git status` 干净；dev:80 冒烟 200。

## 四、待主审

- 长物料名行内换行未实测：受“用现存物料”约束，现存物料名最长 14 字符；后端忽略 productName 覆盖。已加换行兜底样式，若必须验证可用专用长名物料再测。
- 打印验证使用 Chrome print-to-PDF（同打印引擎、A4/100%/12mm），未截取系统原生打印预览窗口。
- 任务三创建的测试订单 `15087`（XSDD20261202000033）保留在租户 1 供复核；如不需要可删除。
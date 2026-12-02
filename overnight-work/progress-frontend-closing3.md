# 前端收尾批 · 卫生清理 + README + L148 打印分页（进度）

- 项目：E:\xm\tuopu-ui（main）
- 接手 HEAD：`f35361e`
- 基线：vue-tsc 21 条 / 16 组；eslint 5 文件 / 6 error / 2 warning
- 落盘：仓库根 `overnight-work/`（仓库无 `out/`）。

## 阶段 0 · 核对

- 前端 dev:80 正常。
- 后端 48082 在任务三数据准备后重启了一次，期间不可用；按提示词等待恢复后继续，不因此停批。
- 任务一、任务二经实测已在历史提交 `a56e267` 完成（见下），本批不重复制造空提交。

## 任务一 · .bak 残留（已完成于 a56e267）

实测：
- `git ls-files '*.bak*'` → 0 条（当前无被跟踪 .bak）。
- `find . -path ./node_modules -prune -o -path ./.git -prune -o -name '*.bak*' -print` → 0 条。
- `git show a56e267` 已删除：
  - `src/api/mes/cal/plan/team.ts.bak`
  - `src/api/mes/cal/shift/index.ts.bak`
  - `src/api/mes/dv/checkplan/machinery.ts.bak`
  - `src/api/mes/dv/checkplan/subject.ts.bak`
- `src/utils/remaining.ts.bak_topu`：当前不存在、未被 git 跟踪；历史中未查到独立增删记录（以 `git ls-files` 实测为准）。
- 结论：无需再删；本项无新 commit。

## 任务二 · README 版本表（已完成于 a56e267）

README 技术栈表实测与 package.json 一致：
- Vue 3.5.34 / Vite 8.1.4 / Element Plus 2.13.7 / TypeScript 6.0.3 / Pinia 3.0.4 / Vue Router 5.0.6 / UnoCSS 66.6.8。
- 结论：无需再改；本项无新 commit。

## 任务三 · L148 打印多明细分页（进行中）

数据：
- 新建测试订单 id=`15087`，单号 `XSDD20261202000033`，客户特斯拉（上海），40 行明细，含大金额行（3 × 12345.67）与长备注；合计 45182.07（接口 totalPrice）。
- 订单 ID/单号/env 见最终报告。

初测（打印 PDF，A4/100%/12mm CSS 边距）：
- 原始 @media print 仅 visibility:hidden，隐藏的应用仍占排版，首版 PDF 空白/仅 1 页且第 31 行起被裁。
- 修正方向：打印态 display:none 隐藏 #app/其他浮层，仅保留含单据的 overlay；html/body 高度/overflow 放开；tfoot 改 table-row-group 防每页重复。
- 表头重复：公司抬头/订单信息移入 thead（title-row colspan=5），与列头一起按页重复。
- 以下待后端恢复后复测四项判据。

### 最终复测（后端已恢复）

数据/环境：
- 订单 id `15087`，单号 `XSDD20261202000033`，40 行；合计 45182.07（接口 totalPrice）。
- 后端 HEAD `59df9f88`；A4 纵向、缩放 100%、CSS `@page` 12mm；Chrome print-to-PDF 与浏览器打印同引擎。
- 代码修正：
  - 打印态用 `display:none` 隐藏 #app/其他浮层，仅保留含单据的 overlay；html/body 放开高度与 overflow。
  - 覆盖 Dialog 封装 `.com-dialog .el-dialog__body` 的 15px !important 内边距，保证首页/末页留白一致。
  - 公司抬头 + 订单信息移入 `thead`（`table-header-group`），与列头一起按页重复。
  - `tfoot` 改 `table-row-group`，合计只留在末页一次。
  - `tr { break-inside: avoid }`、`td { word-break: break-word }`。
- 复测结果：
  1. 表头重复：第 2 页公司抬头、订单信息、列头完整重复；列宽/对齐与首页一致（页面 PNG bbox 左右边界一致）。
  2. 行不截断：第 1 页结束于第 29 行，第 2 页从第 30 行开始，无中间断行；行高完整。
  3. 边距：page-1/page-2 上边距均 65px（130dpi），左/右边界 61/1013 与 60/1013，四周页面边距一致。
  4. 合计：末页合计 120 / 45182.07，与详情页、接口金额一致；全 PDF 仅出现 1 次合计行。
- 截图/证据：
  - `docs/assets/l148/page-1.png`（首页）
  - `docs/assets/l148/page-2.png`（末页）
  - `docs/assets/l148/detail-top.png` / `detail-bottom.png`（详情页合计对照）
  - `docs/assets/l148/print-preview-screen.png`（预览界面）
  - `docs/assets/l148/l148-order-15087-print.pdf`（2 页 PDF 原件）
- 长文本说明：现存 16 个物料名称最长 14 字符；尝试在订单 create/update 中覆盖超长 productName，后端按 productId 快照物料名而忽略。未创建新物料，故本轮未触发行内长文本换行；已加 `word-break: break-word`，分页行完整性由 40 行跨页实测覆盖。
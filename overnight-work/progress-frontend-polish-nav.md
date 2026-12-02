# 前端批 · 侧栏三态区分 + L147 查询区 label 收口（进度）

- 项目：E:\xm\tuopu-ui（main）
- 接手 HEAD：`7c713f6`
- 基线：vue-tsc 21 条 / 16 组；eslint 5 文件 / 6 error / 2 warning
- 口径：只改侧栏菜单样式与必要状态/样式绑定；不动菜单数据、权限、路由；不动冻结仓。
- 落盘：仓库根 `overnight-work/`（仓库无 `out/`）。

## 阶段 0 · 勘察

- 侧栏菜单组件：`src/layout/components/Menu/src/Menu.vue`（scoped 样式 + 全局 popper 样式）。
- 侧栏容器/令牌：`src/styles/apple-theme.scss`（`.ap-sidebar` 选中填充）、`src/styles/var.css`。
- 实况状态类：
  - 当前叶子：`.el-menu-item.is-active`
  - 当前页祖先：`.el-sub-menu.is-active`（被手风琴挤收起时仍保留 is-active）
  - 已展开父级：`.el-sub-menu.is-opened`
  - 折叠弹层：`.el-menu--popup`（teleport 到 body）
- 现状：祖先 `.is-active > title` 与叶子同样整行浅蓝填充；opened 父级仅箭头旋转，几乎无区分。
- before 截图已存 `docs/assets/nav-polish/before-{a,b,c,d}.png`（a 多组展开 via 临时关闭手风琴；b 当前组收起+采购展开；c 叠加态；d 折叠+弹层）。

## 阶段 1 · 侧栏三态

改动：
- `src/styles/apple-theme.scss`：展开态仅当前叶子保留浅蓝填充胶囊；`.el-sub-menu.is-active > title` 显式清背景，不再整行填充（保留 accent 文字/加粗）。
- `src/layout/components/Menu/src/Menu.vue`：
  - 当前页祖先：无填充 + accent + 600 + 行首 3px 左条；被手风琴挤收起时 is-active 仍在，左条/文字保留。
  - 已展开非当前祖先：中性色 600；箭头随 is-opened 旋转、尺寸 14px、对比度提升；根层子菜单容器加 3% 文字色淡底 + 左侧 1px 引导线；嵌套层不叠加。
  - 当前叶子：唯一填充胶囊，hover 保持 active；非选中项 hover 仅在 `@media (hover:hover)` 下给 5% 最淡填充、不改文字色。
  - 折叠态：去掉整块填充，active 图标用 accent 色；保留左侧主色短线。
  - 键盘焦点：菜单项/父级标题 `:focus-visible` 补可见外圈。
  - 弹层全局段：`.v-menu-popper--vertical .el-menu--popup` 内 active 叶子同款胶囊 + hover；引导线/淡背景不进入 teleport 弹层。
- 层级：内联子项字号 13px（父级 14px），容器缩进与层级 padding 共同拉开。

截图（`docs/assets/nav-polish/`）：
- before-a / after-a：展开非当前页组（销售 + 采购同时展开，临时关闭手风琴以便对照）。
- before-b / after-b：当前页所在组被收起（销售管理 accent+左条保留）。
- before-c / after-c：当前页所在组展开（叶子胶囊 + 两层祖先 + 组块叠加）。
- before-d / after-d：折叠图标条 + 二级弹层（发运单 active 胶囊）。
- 悬停态以源码为准（静态截图不强求）；`@media (hover:hover)` 内规则已覆盖。

## 阶段 2 · L147 发运单查询区 label 窄屏换行

改动：`src/views/erp/sale/shipment/index.vue`
- 查询表单加页面级类 `shipment-query-form`，`label-width` 80px → 92px（5 字标签留出 padding）。
- `label` 固定 `flex: 0 0 92px` + `white-space: nowrap`。
- 配套防溢出：`.el-form-item` 与 `.el-form-item__content` 均 `min-width:0`；≤480px 时 item 改 `display:flex; width:100%; margin-right:0`，内容 `flex:1 1 auto`，输入/选择器 `width:100%; max-width:100%`。
- 未改查询字段、接口、表格列。

验收（375px）：
- `docs/assets/nav-polish/l147-before-375.png`：销售订单号/运单号 label 换行。
- `docs/assets/nav-polish/l147-after-375.png`：全部 label 单行（label 高度 32px、nowrap），`document.documentElement.scrollWidth = 375`，无横向滚动条。
- 桌面 1600px 下 `scrollWidth = 1600`，其余列未受影响。
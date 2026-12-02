# 前端批 · 侧栏三态区分 + L147 查询区 label 收口（最终报告）

- 项目：E:\xm\tuopu-ui（main）
- 接手 HEAD：`7c713f6`
- 完成日期：2026-12-02
- 范围：只改侧栏菜单样式/必要类绑定与发运单查询区样式；未动菜单数据、权限、路由逻辑；未动冻结仓 E:\xm\yudao-ui-admin-vue3。

## 一、改动文件

| 文件 | 内容 |
|---|---|
| `src/styles/apple-theme.scss` | 展开态仅当前叶子保留填充胶囊；当前页祖先显式清背景，不再整行浅蓝 |
| `src/layout/components/Menu/src/Menu.vue` | 三态样式（祖先左条、opened 加粗/箭头/引导线+淡底、叶子胶囊）、hover 分档、折叠态 accent 图标、focus-visible、弹层胶囊（全局段） |
| `src/views/erp/sale/shipment/index.vue` | 查询表单 `label-width` 92px、label nowrap、min-width:0 + 窄屏 flex/宽度自适应；任务一运单号列逻辑未动 |
| `docs/assets/nav-polish/*.png` | 10 张验收截图（a-d 前后 + 375px 前后） |
| `overnight-work/progress-frontend-polish-nav.md` | 过程记录 |
| `overnight-work/final-report-frontend-polish-nav.md` | 本报告 |

## 二、逐项结果

### 任务一：侧栏三态区分

- 状态优先级：当前叶子（唯一填充胶囊）> 当前页祖先（accent + 600 + 3px 左条，无填充）> 已展开父级（中性色 600 + 上翻箭头 + 根层子菜单淡底/左引导线）> hover（5% 最淡填充，不改文字色）。
- 当前页祖先被手风琴挤收起时，`.is-active` 保留，accent 文字与左条仍在（截图 b）。
- active 与 opened 叠加：叶子胶囊 + 两层祖先左条 + 组块淡底同时存在（截图 c）。
- 已展开非当前组：加粗、无整行填充，子菜单容器读成一个块；嵌套层不叠加背景（截图 a）。
- 折叠图标条：去掉整块填充，active 图标用 accent 色，保留左侧主色短线（截图 d）。
- 弹层：`.v-menu-popper--vertical .el-menu--popup` 内 active 叶子同款胶囊 + hover；引导线/淡背景不进入 teleport 弹层（截图 d 的二级弹层）。
- 键盘焦点：菜单项与 sub-menu title 补 `:focus-visible` 2px 外圈。
- hover 规则全部包在 `@media (hover:hover)` 内；静态截图不强求，以源码为准。

commit：`7e99247 style(layout): 侧栏菜单三态区分（active/祖先/opened）`

### 任务二：L147 发运单查询区 label 窄屏换行

- 查询表单加 `shipment-query-form`，label 宽度 80→92px，`white-space: nowrap`。
- 防溢出配套：form-item/content `min-width:0`；≤480px 时 item 满宽 flex、内容 `flex:1 1 auto`、输入/选择器 `width:100%; max-width:100%`。
- 375px 实测：6 个 label 均单行（高度 32px、nowrap），`document.documentElement.scrollWidth = 375`，无横向滚动条。
- 1600px 实测：`scrollWidth = 1600`，查询区与表格其余列无挤压。
- 未改字段、接口、表格列与状态文案。

commit：`0186bbf fix(erp): 发运单查询区 label 窄屏不换行`

## 三、截图清单（`docs/assets/nav-polish/`）

| 文件 | 内容 |
|---|---|
| `before-a.png` / `after-a.png` | 非当前页组展开（销售 + 采购同时展开，临时关闭手风琴便于对照） |
| `before-b.png` / `after-b.png` | 当前页组被收起，祖先 accent + 左条保留 |
| `before-c.png` / `after-c.png` | 当前页组展开（胶囊 + 两层祖先 + 组块叠加） |
| `before-d.png` / `after-d.png` | 折叠图标条 + 二级弹层（发运单 active 胶囊） |
| `l147-before-375.png` / `l147-after-375.png` | 375px 查询区 label 换行 / 不换行，均无横向滚动 |

## 四、基线对比

| 项目 | 基线 | 本批完成 |
|---|---|---|
| vue-tsc | 21 条 / 16 组 | **21 条 / 16 组**（同集合，无新增） |
| eslint | 5 文件 / 6 error / 2 warning | **5 文件 / 6 error / 2 warning**（无新增） |
| eslint 自研新增 | 0 | **0** |

## 五、提交与 HEAD

- `7e99247` 任务一（侧栏三态）
- `0186bbf` 任务二（查询区 label）
- 本报告随后单独提交；代码最终 HEAD 为 `0186bbf`，推送后以远端 HEAD 为准。

## 六、待主审

- hover 态按提示词要求以源码为准，未做静态截图。
- 键盘 `:focus-visible` 已实现，未单独截图。
- 375px 验收在移动端抽屉收起态下截图（与用户实际窄屏浏览一致）；抽屉本身未做专项改造。
- 截图 a 为便于同屏对照，临时关闭了手风琴（`uniqueOpened=false`），截完已恢复默认 `true`，未改代码/配置。
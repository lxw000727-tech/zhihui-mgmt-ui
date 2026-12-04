# 悬浮卡片 + 毛玻璃（第 1 版质感）落地日志

> blur 启用：侧栏与顶栏面板保留 `backdrop-filter: saturate(180%) blur(20px)`；但外壳背后是静态浅灰底，blur 对纯色几乎不可见，视觉贡献主要来自半透明白底、圆角与阴影；只有当内容/窗口从面板后经过时才可能看到轻微模糊。验收不以 blur 可见为达标条件。

## 步骤 0 · 定位与基线

- 前端 HEAD：`2b38459`，工作区干净。
- 外壳：`src/layout/Layout.vue` 根 section 为 100%×100% relative，背景 `--app-content-bg-color`（#f5f5f7）。
- 经典布局（默认 sidebar-nav）：`src/layout/components/useRenderLayout.tsx`
  - 侧栏：`absolute top-0 left-0 h-full ap-sidebar`；
  - 内容：`absolute top-0 h-[100%]`，`left/w` 按 `--left-menu-max-width` 计算；
  - 顶栏+TagsView：内容内固定层 `fixed top-0 left-0 z-10`，ToolHeader 52px + TagsView 35px；
  - 滚动：内容内 ElScrollbar，AppView 在滚动区。
- 视口 1600 基线：侧栏 264→上一批已 272、顶栏 52、TagsView 35、内容 padding 24、卡片圆角 12、卡片阴影为两级弱阴影；收起 64 且 wsCache 保持。
- `el-card` 全仓使用点：**113 处**；`ContentWrap` 使用 571 处（全局令牌波及面大，本轮以 `.el-card`/`--ap-radius-card`/`--ap-shadow-card` 统一）。
- 改前截图：`overnight-work/style-floating-before/`（复用上一批 after 基线，同 admin、同数据、同视口：workbench 1366/1600/1920，list/form/detail 1600，collapsed 1600）。

## 步骤 1 · 外壳改造

- 新增 layout 令牌（`src/styles/var.css`）：
  - `--app-shell-gap: 10px`；`--app-shell-bg: #f4f5f7`；
  - `--app-float-bg: rgba(255,255,255,.74)`；`--app-float-radius: 16px`；`--app-float-shadow: 0 4px 24px rgba(0,0,0,.06)`。
- `Layout.vue`：根背景改为 `--app-shell-bg`（浅灰），内容区 AppView 仍为 `--app-content-bg-color`，形成灰底。
- `useRenderLayout.tsx`（classic）：
  - 侧栏 `top/left: 10px`，`height: calc(100% - 20px)`；移除右边框；
  - 内容 `top: 10px`，高度减 20px，`left/width` 统一加 `2×gap`；
  - 顶栏+TagsView 固定层 `top:10px`、`left: calc(var(--left-menu-max-width)+20px)`、宽度减 20px，新增 `v-layout__header` 类；
  - 移动端侧栏 z 从 3000 降到 1990，低于 el-overlay（2000/4000）。
- `apple-theme.scss`：
  - `.ap-sidebar` 半透明白 `rgba(255,255,255,.74)`、圆角16、柔和阴影、`overflow:hidden`；保留 blur；
  - `.v-layout__header` 同材质/同圆角/同阴影，ToolHeader、TagsView 背景透明，去掉上下分隔线；
  - 菜单项左右 margin 8px、圆角 **10px**；选中浅蓝胶囊（primary 12%）、hover 6%、父级选中 8%；
  - 移动端 media 覆盖：侧栏/顶栏/内容贴边全高、无圆角/阴影，保持抽屉全高。
  - 卡片：`--ap-radius-card` 12→16；新增 `--ap-shadow-card: 0 4px 24px rgba(0,0,0,.06)`；`.el-card` 阴影统一、边框极浅（rgba .035）。

## 步骤 2 · 卡片与工作台

- 全局 `.el-card` 使用 16px / 柔和阴影；列表、表单、详情三页的 ContentWrap 均自动受益，未改页面样式。
- 白名单页面 style 改动：
  - `src/views/erp/home/index.vue` **仅 style 块，+6/-4 行**：`.wb-kpi` 去边框、加 `--ap-shadow-card`、hover 改为柔和阴影；`.wb-card` 去边框、加 `--ap-shadow-card`。未改模板/脚本/文案/数据。
- 工作台 1600 四张 KPI 卡仍一行 4 张；图表高度不变。

## 步骤 3 · 实测与回归

- 三档 sidebar：1366 **248**、1600 **272**、1920 **288**；收起 64；刷新保持。
- 外壳 computed：侧栏 top/left 10、圆角16、bg `rgba(255,255,255,.74)`、shadow `0 4px 24px rgba(0,0,0,.06)`；header top10/left `sidebar+20`、圆角16；卡片圆角16、阴影同令牌；选中胶囊圆角10、bg `rgba(47,109,246,.12)`；根背景 `rgb(244,245,247)`。
- body 横向溢出：1366/1600/1920 四页均 0；1280 工作台/列表 0。
- 1366：表格固定操作列可见，分页完整（pagination right 1559 < card right 1576 @1600；1366 截图可见完整分页），表单 label 不错行。
- 弹窗 overlay z=2023，覆盖全视口；设置抽屉 overlay z=4000；移动端侧栏 z=1990 低于 overlay。
- 收起态 hover 子菜单弹层可见（`popupVisible=2`），不被侧栏圆角裁剪；侧栏 600px 高内部滚动 `scrollTop 0→95`，未被 overflow 裁剪。
- 顶栏用户下拉可见（`个人档案` 菜单），未被圆角裁剪。
- TagsView 高度 35px；标签关闭按钮 hover 后点击生效（2→1）；未改其行为。
- 移动端 390：关闭 0 → 打开 248 → 点外部关闭 0；遮罩 z99 低于侧栏1990，层级正常。
- 登录页无 `.v-layout`，样式未波及，body 溢出 0。
- 截图：`overnight-work/style-floating-after/`（workbench/list/form/detail ×3 档、collapsed、popup、dropdown、drawer、mobile、login、tags、sidebar-scroll）。

## 步骤 4 · 门禁

- `pnpm test:smoke`：147 passed / 0 failed，连续两轮（5.8m / 5.7m；最终精确代码再跑 1 次 5.8m）。
- `pnpm ts:check`：0 error。
- `pnpm eslint`：0 error / 0 warning。
- `pnpm build:local`：成功 13.73s；`dist-style` 预览构建成功 13.94s，工作台样式在 build 产物中复查生效。

## 步骤 5 · 说明

- 旧 `dist-style` 预览 4174 + 临时 48086 仅用于截图/冒烟，已停止；用户 48082/80 未重启/未操作。
- 未改业务逻辑、接口、权限、菜单、路由、文案、数据口径；未改后端。

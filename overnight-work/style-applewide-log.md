# 苹果极简加宽 · 第 1 版优化版 落地日志

## 步骤 0 · 定位与基线（2026-12-04）

- 前端 HEAD：`bb0d7cd`；工作区干净。
- 侧栏：`src/styles/var.css --left-menu-max-width`，由 `src/layout/components/useRenderLayout.tsx` 的 `w-[var(--left-menu-max-width)]` 与左右偏移使用；收起态 `--left-menu-min-width: 64px`。
- 顶栏：`--logo-height: 50px`，`--top-tool-height: var(--logo-height)`；`ToolHeader.vue` 以 `h-[var(--top-tool-height)]` 渲染。
- TagsView：`--tags-view-height: 35px`（未改）。
- 内容区：`src/layout/components/AppView.vue` 使用 `--app-content-padding`，基线值 `24px`（已符合 24 节奏，未改）。
- 菜单行高：`src/styles/apple-theme.scss .ap-sidebar` 的 `--nav-l1-height / --nav-l2-height / --nav-l3-height`。
- 1600px 基线实测：侧栏 **264px**、顶栏 **50px**、TagsView **35px**、内容 padding **24px**、一级菜单行高 **36px**、收起态 **64px**、body 横向溢出 0。
- 改前截图（1600×1000）：`overnight-work/style-applewide-before/{workbench,sale-order-list,sale-order-form,sale-order-detail,collapsed-workbench}.png`。

## 步骤 1 · 侧栏加宽

- `--left-menu-max-width`：`clamp(264px, calc(144px + 7.5vw), 360px)` → **`clamp(248px, 17vw, 288px)`**。
- 实测（computed width）：
  - 1366px → **248px**
  - 1600px → **272px**
  - 1920px → **288px**
  - 1280px → **248px**（冒烟）
- 收起态保持 `64px`；展开/收起后图表、表格重算，body 横向溢出 0。
- 菜单行高（1600px）：一级 `36px → 40px`；二级 `32px → 36px`；三级 `31px → 33px`。三档宽度下侧栏菜单文本 `scrollWidth <= clientWidth`，无省略号截断（一级/二级均抽查）。
- 折叠状态增加持久化（`app store.collapse` 写 wsCache）：收起后切页/刷新仍为 64px；移动端 390px 下初始 0、点开 248、点外部关闭 0。

## 步骤 2 · 顶栏与内容区

- `--logo-height`：50px → **52px**；`--top-tool-height` 同步为 52px。TagsView 保持 35px，无遮挡/错位。
- 内容区 `--app-content-padding` 已为 **24px**，未改（24 节奏已满足）。
- 工作台 1600px 四张经营卡仍一行 4 张；1366px 也保持 4 张，图表高度未改。
- 顶栏用户下拉可正常展开；收起态图表 canvas 实测 902px 宽，随布局重算无残留旧尺寸。

## 步骤 3 · 多页多宽度验收

- 页面：工作台、销售订单列表、销售订单表单、销售订单详情。
- 宽度：1366 / 1600 / 1920 三档全部实测，body 横向溢出均为 0；表格内部横滚允许，固定操作列与分页可见；表单 label 不挤压。
- 收起态 1600px 四页均实测；刷新后保持 64px。
- 1280px 工作台/列表冒烟：侧栏 248px、body 溢出 0。
- 移动端 390px：抽屉关闭 0 → 打开 248 → 点外部关闭 0，无 body 横向溢出。
- 每档截图：`overnight-work/style-applewide-after/`（workbench/list/form/detail × 3 档 + collapsed 4 页 + mobile + topbar-dropdown）。
- 顶栏用户下拉展开位置正常。

## 步骤 4 · 门禁

- `pnpm ts:check`：0 error。
- `pnpm lint:eslint:check`：0 error / 0 warning。
- `pnpm test:smoke`：147 passed / 0 failed，连续两轮（6.0m / 5.9m）。
- `pnpm build:local`：成功（13.56s）；样式预览构建 13.24s。
- 侧栏冒烟断言同步更新为 1366/1600/1920 → 248/272/288（原 1500/2000/2800 的旧尺寸不再适用）。

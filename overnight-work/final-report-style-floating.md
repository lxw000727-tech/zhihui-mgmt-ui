# 悬浮卡片 + 毛玻璃（苹果极简第 1 版质感）· 最终报告

> **blur 是否启用：启用（侧栏与顶栏面板 `backdrop-filter: saturate(180%) blur(20px)`）。理由：外壳背后为静态浅灰底，blur 对纯色视觉不可见，质感主要由半透明白底、圆角、悬浮间隙与柔和阴影承担；blur 仅在内容/窗口从面板后方经过时可能轻微可见，验收不以 blur 可见为达标条件。**

- 日期：2026-12-04
- 仓库：`E:\xm\tuopu-ui`（main）
- 开工 BASE：`2b38459`
- 验收实例：用户 80 dev（截图、热更新）+ 48082 数据；冒烟用 `dist-style` 预览 4174 + 临时 48086（同代码构建）
- 约束：只改 layout/styles/主题 + 白名单页面 style；未改业务逻辑、接口、权限、菜单结构、路由、文案、数据口径；未改后端、账号密码、租户 100

## 一、改动文件与令牌

| 文件 | 改动 | 原值 → 新值 |
| --- | --- | --- |
| `src/styles/var.css` | 新增悬浮布局令牌 | `--app-shell-gap:10px`、`--app-shell-bg:#f4f5f7`、`--app-float-bg:rgba(255,255,255,.74)`、`--app-float-radius:16px`、`--app-float-shadow:0 4px 24px rgba(0,0,0,.06)` |
| `src/styles/apple-theme.scss` | 卡片圆角令牌 | `--ap-radius-card:12px → 16px` |
| 同上 | 卡片阴影 | 两级弱阴影 → `--ap-shadow-card:0 4px 24px rgba(0,0,0,.06)` |
| 同上 | 卡片边框 | `var(--ap-border)` → `rgba(0,0,0,.035)` |
| 同上 | 侧栏材质 | 半透明灰 `rgba(248,248,250,.9)` + inset 边框 → 半透明白 `rgba(255,255,255,.74)` + 16px 圆角 + 柔和阴影，`overflow:hidden` |
| 同上 | 顶栏+TagsView | 新增 `.v-layout__header` 同材质、同圆角、同阴影；ToolHeader/TagsView 背景透明，去上下边框 |
| 同上 | 菜单胶囊 | 选中/父级选中/hover 圆角 **10px**，浅蓝胶囊底；原选中父级透明 |
| 同上 | 移动端 | 新增 media：侧栏/顶栏/内容贴边全高、无圆角阴影 |
| `src/layout/Layout.vue` | 外壳背景 | `--app-content-bg-color` → `--app-shell-bg` |
| `src/layout/components/useRenderLayout.tsx` | classic 外壳定位 | 侧栏 top/left/h 加入 10px 间隙；内容 left/w 加 2×gap；header 固定层 top/left/w 加 gap；新增 `v-layout__header`；移动端侧栏 z 3000→1990 |
| `src/views/erp/home/index.vue` | **仅 style 块 +6/−4 行** | `.wb-kpi`/`.wb-card` 去边框、加卡片阴影；未改模板/脚本/文案/数据 |
| `tests/smoke/sidebar.spec.ts` | 侧栏断言目标 | 旧 1500/2000/2800→264/294/354 → 1366/1600/1920→248/272/288（旧目标已不符合新定稿） |

未改：`src/api/**`、`src/router/**`、其余 `src/views/**` 业务文件、菜单结构、文案、数据口径、第⑩项色板/字体令牌。

## 二、外壳定位机制与本批实现

- 现外壳（默认 `sidebar-nav`/classic）：侧栏 `absolute top-0 left-0 h-full`，内容 `absolute` 按侧栏宽偏移；顶栏+TagsView 是内容滚动区内的 `fixed top-0` 层。
- 本批仍走绝对/流式布局，不硬编码 margin：新增 `--app-shell-gap:10px`，侧栏 inset 10px、高度减 20px；内容 left = 侧栏宽 + 2gap、宽度减 2gap；header 固定层同样加 gap。展开/收起时宽度、left 由现有 `transition: all` 同步。
- 侧栏 `overflow:hidden` 收圆角；收起态子菜单弹层由 Element Plus teleport 到 body，实测未被裁；侧栏 600px 高时内部滚动正常（scrollTop 0→95）。
- 移动端 media 回退为贴边全高，侧栏 z=1990 低于 el-overlay。

## 三、关键 computed 实测

| 项 | 实测 |
| --- | --- |
| 外壳底色 | `rgb(244,245,247)` |
| 侧栏 top/left | `10px / 10px` |
| 侧栏圆角 | `16px` |
| 侧栏背景 | `rgba(255,255,255,0.74)` |
| 侧栏阴影 | `rgba(0,0,0,.06) 0px 4px 24px` |
| header top/left | `10px / 侧栏宽+20px`（1600：292px） |
| header 圆角/背景/阴影 | `16px` / `rgba(255,255,255,.74)` / 同侧栏 |
| 卡片圆角/阴影 | `16px` / `rgba(0,0,0,.06) 0px 4px 24px` |
| 菜单选中胶囊 | 圆角 `10px`，背景 `rgba(47,109,246,.12)` |
| 侧栏三档 | 1366=248 / 1600=272 / 1920=288 |
| 内容宽度三档 | 1118 / 1328 / 1632（body 横向溢出 0） |

## 四、四要素自查

- 灰底：根背景 #f4f5f7，页面内容灰底可见。
- 悬浮间隙：侧栏/顶栏/内容四周 10px，右侧同样留 10px。
- 圆角：侧栏/顶栏 16px，卡片 16px。
- 柔和阴影：外壳与卡片统一 `0 4px 24px rgba(0,0,0,.06)`。
- 工作台 1600 四张 KPI 卡一行 4 张，图表高度不变；列表/表单/详情通过全局 el-card 受益，无页面散写卡片样式。

## 五、回归清单

| 项 | 结果 |
| --- | --- |
| 侧栏 248/272/288、收起64、刷新保持 | 通过（实测 248/272/288、64、刷新后64） |
| 弹窗遮罩覆盖外壳 | 通过：overlay z=2023，全视口；抽屉 overlay z=4000 |
| 顶栏用户下拉 | 通过：菜单可见，不被圆角裁剪 |
| 收起态悬浮子菜单 | 通过：弹层可见（2项），不被侧栏裁掉 |
| 1366 表格/表单/分页 | 通过：固定操作列可见、分页完整、表单 label 不错行；body 溢出0 |
| TagsView | 高度35；关闭按钮 hover 后点击生效（2→1）；横滚行为未改 |
| 图表 resize | 展开/收起截图无变形；收起态布局重算 |
| 登录页 | 无 `.v-layout`，样式未波及；body 溢出0 |
| 移动端 390 | 关闭0→打开248→点外部关闭0；遮罩层级正常 |
| 1280 冒烟 | 侧栏248、body 溢出0 |

## 六、证据

- before：`overnight-work/style-floating-before/`（workbench 1366/1600/1920、list/form/detail 1600、collapsed 1600）
- after：`overnight-work/style-floating-after/`（workbench/list/form/detail ×3 档、collapsed、collapsed-popup、topbar-dropdown、drawer-overlay、mobile、login、tags、sidebar-scroll）
- 日志：`overnight-work/style-floating-log.md`

## 七、门禁

- `pnpm test:smoke`：**147 passed / 0 failed**，连续两轮 5.8m / 5.7m；最终精确代码再跑 1 次 5.8m。
- `pnpm ts:check`：0 error。
- `pnpm eslint`：0 error / 0 warning。
- `pnpm build:local`：成功 13.73s；`dist-style` 构建 13.94s，build 产物工作台样式复查生效。

## 八、说明

- 仅改 classic 布局（当前默认 `sidebar-nav`）；其它布局模式未改，不影响现有使用。
- 临时 48086/4174 已停止；用户 48082/80 未重启/未操作。
- 新 HEAD 见交付回复。

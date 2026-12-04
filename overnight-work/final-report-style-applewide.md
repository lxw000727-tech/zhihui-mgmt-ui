# 苹果极简加宽（第 1 版优化版）· 最终报告

- 日期：2026-12-04
- 仓库：`E:\xm\tuopu-ui`（main）
- 开工基线 HEAD：`bb0d7cd`
- 验收实例：用户 80 端口前端（dev 热更新）+ 48082 数据；样式冒烟用 `dist-style` 预览 4174 + 临时 48086（同代码构建）
- 约束：只改前端样式/布局层；未改业务逻辑、接口、权限、菜单结构、路由、文案、数据口径；未改后端、账号密码、租户 100

## 一、改动文件与原值/新值

| 文件 | 改动 | 原值 | 新值 |
| --- | --- | --- | --- |
| `src/styles/var.css` | 侧栏展开宽度 | `clamp(264px, calc(144px + 7.5vw), 360px)` | `clamp(248px, 17vw, 288px)` |
| `src/styles/var.css` | 顶栏/Logo 高度 | `--logo-height: 50px`（top-tool 继承） | `--logo-height: 52px`（top-tool 继承 52px） |
| `src/styles/apple-theme.scss` | 一级菜单行高 | `clamp(36px, calc(24px + 0.75vw), 46px)` | `clamp(38px, calc(26px + 0.875vw), 44px)`（1600=40） |
| 同上 | 二级菜单行高 | `clamp(32px, calc(23px + 0.55vw), 38px)` | `clamp(34px, calc(26px + 0.625vw), 40px)`（1600=36） |
| 同上 | 三级菜单行高 | `clamp(31px, calc(22px + 0.5vw), 36px)` | `clamp(32px, calc(26px + 0.4375vw), 37px)`（1600=33） |
| `src/store/modules/app.ts` | 收起状态持久化 | 不持久化，刷新回展开 | `collapse` 写入 wsCache，刷新/切页保持 |
| `tests/smoke/sidebar.spec.ts` | 侧栏断言目标 | 1500/2000/2800 → 264/294/354 | 1366/1600/1920 → 248/272/288 |

未改：TagsView 高度 35px、内容区 padding 24px（已符合 24 节奏）、圆角/边框/色板/字体令牌、菜单结构、路由、业务代码。

## 二、步骤 0 机制说明

- 展开宽度由 `var.css --left-menu-max-width` 单一变量控制，`useRenderLayout.tsx` 用它设置侧栏宽度、内容区 `left/width`，Meta 无需改。
- 顶栏高度由 `--top-tool-height` 控制，且 `--logo-height` 同步驱动 Logo 与侧栏顶部高度。
- 内容区 padding 由 `AppView.vue` 的 `--app-content-padding` 控制，基线已是 24px。
- TagsView 由 `--tags-view-height: 35px` 控制，保持不变。
- 菜单行高集中在 `.ap-sidebar` 的 `--nav-l1/l2/l3-height`，未散写页面宽度。

## 三、三档实测宽度

| 视口 | 目标 | 实测 |
| --- | --- | --- |
| 1366 | 248 | **248** |
| 1600 | 272 | **272** |
| 1920 | 288 | **288** |
| 1280（冒烟） | 248 | **248** |
| 收起态 | 64 | **64**（切页/刷新保持） |

误差 0px（要求 ±4px）。三档菜单文本无省略号截断；1600 下一级菜单行高 40px、二级 36px。内容区宽度 1118 / 1328 / 1632，body 横向溢出均为 0。

## 四、Before / After 结论

- 1600px 侧栏 264 → 272，菜单更舒展；顶栏 50 → 52；页面主内容左右留白保持 24px。
- 工作台 1600 四张 KPI 卡仍一行 4 张；1366 也保持 4 张，图表高度不变；收起态图表 canvas 重算为 902px，无变形/旧尺寸残留。
- 四页 × 三档 + 收起态：表格固定操作列与分页可见，表单 label 不错行；顶栏用户下拉正常；移动端抽屉开合正常。
- 截图：
  - before：`overnight-work/style-applewide-before/`
  - after：`overnight-work/style-applewide-after/`

## 五、门禁

| 检查 | 结果 |
| --- | --- |
| vue-tsc | **0 error** |
| eslint | **0 error / 0 warning** |
| test:smoke | **147 passed / 0 failed**，连续两轮 6.0m / 5.9m |
| build:local | 成功 13.56s；样式预览构建 13.24s |

## 六、说明与遗留

- 新增“收起状态持久化”属于布局状态一致性修复，不是业务逻辑；用于满足“刷新后收起/展开状态保持”的验收。
- 1600px 销售订单列表列较多，表格内部横向滚动存在（允许），固定操作列与分页完整；body 无横向滚动。
- 未改 TagsView 高度；多标签仍沿用现有滚动/关闭行为，仅随顶栏 52px 下移 2px，无遮挡。
- 临时 48086/4174 已停止；用户 48082/80 未重启/未操作。
- 总提交与新 HEAD 见交付回复。

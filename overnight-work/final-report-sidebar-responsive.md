# 侧边栏响应式尺寸阶梯（最终报告）

- 项目：E:\xm\tuopu-ui（main）
- 开工 HEAD：`143d056`
- 代码 commit：`38d9688 feat(layout): 侧栏尺寸改响应式 clamp 阶梯`
- F++ 样式（毛玻璃、层级、pill、引导线、搜索、手风琴）保持不变，仅把尺寸换成 CSS 变量 + `clamp()`。
- 未改后端/菜单数据/路由/账号密码/租户 100。

## 一、改动文件

| 文件:行 | 内容 |
|---|---|
| `src/styles/var.css:4` | 侧栏宽 `--left-menu-max-width: clamp(264px, calc(144px + 7.5vw), 360px)` |
| `src/styles/apple-theme.scss:431-445` | `.ap-sidebar` 上定义全部响应式变量；右边框改为 inset box-shadow，宽度不额外 +1px |
| `src/layout/components/Menu/src/Menu.vue:800-850` | 一/二/三级字号、行高、缩进改用 `--nav-l1/2/3-*` 变量；引导线 `left: var(--nav-guide-left)` |
| `src/layout/components/Menu/src/Menu.vue:719-735` | 搜索框字号改 `var(--nav-search-font)` |
| `src/layout/components/Logo/src/Logo.vue:82,96-99` | Logo 标题加 `v-logo__title`，字号 `var(--nav-logo-font, 16px)` |

## 二、定版公式与实测

定义在 `.ap-sidebar`（全局继承）：

```
--nav-l1-font: clamp(15px, calc(11px + 0.21vw), 17.5px);
--nav-l1-height: clamp(36px, calc(24px + 0.75vw), 46px);
--nav-l2-font: clamp(13.5px, calc(10.5px + 0.16vw), 15.5px);
--nav-l2-height: clamp(32px, calc(23px + 0.55vw), 38px);
--nav-l2-indent: clamp(36px, calc(20px + 0.85vw), 48px);
--nav-l3-font: clamp(13px, calc(10px + 0.16vw), 15px);
--nav-l3-height: clamp(31px, calc(22px + 0.5vw), 36px);
--nav-l3-indent: calc(var(--nav-l2-indent) + 14px);
--nav-guide-left: var(--nav-l2-indent);
--nav-icon-size: clamp(17px, calc(13px + 0.18vw), 19px);
--nav-search-font: clamp(13px, calc(9px + 0.2vw), 15px);
--nav-logo-font: clamp(15px, calc(11px + 0.22vw), 18px);
```

侧栏宽：`clamp(264px, calc(144px + 7.5vw), 360px)`；参考点 1500→264、2000→294、2400→324、2800→354、3200→360。

### 实测（窗口 CSS 宽度 / 100% 缩放）

| 窗口宽 | 侧栏 offsetWidth | L1 字号/行高 | L2 字号/行高/缩进 | L3 字号/行高/缩进 | Logo | 搜索字号 |
|---|---|---|---|---|---|---|
| 1500 | **264** | 15px / 36px | 13.5px / 32px / 36px | 13px / 31px / 50px | 15px | 13px |
| 2000 | **294** | 15.2px / 39px | 13.7px / 34px / 37px | 13.2px / 32px / 51px | 15.4px | 13px |
| 2800 | **354** | 16.88px / 45px | 14.98px / 38px / 43.8px | 14.48px / 36px / 57.8px | 17.16px | 14.6px |

- 引导线位置 = 当前 L2 缩进（36 / 37 / 43.8px），三级文字距线 14px。
- 三档 `scrollWidth == offsetWidth`，内容区为剩余宽度；无横向滚动。
- 2800 档折叠态 `offsetWidth == 64`，图标栏可用、图标不拉伸。

## 三、验收截图（`docs/assets/sidebar-responsive/`）

| 文件 | 内容 |
|---|---|
| `1500.png` | 1500 宽，协同办公→流程中心→待办任务三级展开、选中，无横向溢出 |
| `2000.png` | 2000 宽同三级结构，尺寸放大 |
| `2800.png` | 2800 宽同三级结构，尺寸继续放大 |
| `search-invoice-2800.png` | 2800 档搜索「发票」仍只剩财务管理→发票管理链 |
| `collapsed-2800.png` | 2800 档折叠图标栏，宽度 64 |

## 四、门禁

| 项目 | 基线 | 本批 |
|---|---|---|
| vue-tsc | 21 条 / 16 组 | **21 条 / 16 组**（无新增） |
| eslint 全量 | 5 文件 / 6 error / 2 warning | **5 文件 / 6 error / 2 warning** |
| 改动文件 eslint | — | **0 error / 0 warning** |

## 五、提交与状态

- 代码/截图 commit：待提交后回报。
- 本报告随后提交；推送后回报最终 HEAD。
- `git status` 干净、dev:80 冒烟 200。
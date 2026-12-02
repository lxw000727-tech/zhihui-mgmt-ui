# 侧边栏 F++ 定版落地（最终报告）

- 项目：E:\xm\tuopu-ui（main）
- 开工 HEAD：`576d58c`
- 代码 commit：`bad6c0e feat(layout): 侧栏 F++ 定版（比例/层级/搜索）`
- 未改后端代码/接口、账号密码；未碰租户 100。

## 一、改动文件

| 文件:行 | 内容 |
|---|---|
| `src/styles/var.css:4` | `--left-menu-max-width: 264px` |
| `src/styles/apple-theme.scss:428-441` | 侧栏 `rgba(248,248,250,.9)` 毛玻璃、右侧发丝框、`box-sizing:border-box`、`overflow-x:hidden` |
| `src/layout/components/Menu/src/components/useRenderMenuItem.tsx:43,54` | 按递归深度输出 `v-menu__item--level-1/2/3`，样式按深度而非菜单名 |
| `src/layout/components/Menu/src/Menu.vue:171-262` | 菜单搜索：树过滤、命中链、清空恢复、折叠退出搜索 |
| `src/layout/components/Menu/src/Menu.vue:567,672-700` | 侧栏宽度/搜索框/无匹配/过滤树渲染 |
| `src/layout/components/Menu/src/Menu.vue:719-790` | 搜索框、仅纵向滚动区、横向滚动条隐藏、搜索态强制展开过滤链 |
| `src/layout/components/Menu/src/Menu.vue:800-940` | F++ 层级：一级 36/15/700、二级 32/13.5/600、三级 31/13/400 + 引导线；叶 pill 选中态、箭头 90° |

## 二、定版实现

### 布局与滚动
- 侧栏固定 264px；Logo 与搜索框固定，搜索框下方 `v-menu__scroll` 是唯一纵向滚动区。
- `.ap-sidebar`、`.v-menu`、菜单、scrollbar wrap/view 全部 `overflow-x:hidden`；横向滚动条 `display:none`。
- 实测展开态侧栏 `scrollWidth=264`，折叠态 `64`，页面无横向溢出。

### 视觉
- 毛玻璃浅底 `rgba(248,248,250,.9)` + `backdrop-filter`，右侧 1px 发丝线。
- 一级 36px / 15px / 700 / `#1d1d1f`，图标 17px，箭展开转 90°。
- 二级 32px / 13.5px / 600 / `#1d1d1f`，缩进 36px，可独立展开。
- 三级 31px / 13px / 400 / `#3a3a3c`，缩进 50px；二级父容器左侧 1px `rgba(0,0,0,.08)` 引导线，文字距线 14px。
- 子菜单 `el-menu--inline` 文档流内展开，无浮层/块背景。
- 当前叶子 pill：`rgba(47,109,246,.12)` + `#2f6df6` + 600，无左竖条；一级叶子同口径。
- 长菜单名单行省略，不撑宽/不换行。

### 搜索
- Logo 下方搜索框：浅灰底 `rgba(120,120,128,.12)`、8px 圆角、无边框、占位「搜索菜单」。
- 纯前端过滤现有 `permissionStore` 菜单树，只显示命中项 + 祖先链；搜索态 `v-menu--searching` 强制展开过滤树（规避 ElMenu 子菜单注册时序），临时关闭手风琴。
- 无命中显示「无匹配菜单」；清空恢复搜索前打开路径与选中项；折叠图标栏时自动退出搜索。

## 三、验收截图（`docs/assets/sidebar-fpp/`）

| 文件 | 验收点 |
|---|---|
| `office-3level.png` | 1600×900 全屏；协同办公→流程中心→待办任务三级展开，待办任务选中 pill，无横向滚动 |
| `search-invoice.png` | 搜索「发票」只显示 财务管理→发票管理 链，链路展开 |
| `accordion.png` | 展开采购管理后仅采购管理保持 opened（销售管理自动收起） |
| `refresh-ancestors.png` | 刷新在待办任务页面，协同办公/流程中心自动展开且待办任务选中 |
| `collapsed.png` | 折叠图标栏可用、无错位，搜索框隐藏 |

补充验证：
- 搜索「zzzz」显示「无匹配菜单」；清空后恢复「待办任务」选中及协同办公/流程中心展开。
- 折叠时若有搜索词，自动清空并恢复完整图标栏。

## 四、门禁

| 项目 | 基线 | 本批 |
|---|---|---|
| vue-tsc | 21 条 / 16 组 | **21 条 / 16 组**（无新增） |
| eslint 全量 | 5 文件 / 6 error / 2 warning | **5 文件 / 6 error / 2 warning** |
| 改动文件 eslint | — | **0 error / 0 warning** |

## 五、提交与状态

- 代码/截图 commit：`bad6c0e`
- 本报告随后提交；推送后回报最终 HEAD。
- `git status` 干净、dev:80 冒烟 200。
# 侧栏 / 顶栏 / 列表检索区 视觉审计

> 基线：`tuopu-ui` main `a56e267`（2026-12-01）
> 性质：**只审计、不改代码**。实施排在 C 期关项之后，本文档不含任何已落地的布局改动。
> 口径：每条按「现状问题 → 规范目标（带数值）→ 涉及文件」书写；数值为目标值，实施时以本文件为准收口到设计令牌。

## 0. 结论摘要

| 区域 | 最严重的问题 | 一句话目标 |
|---|---|---|
| 左侧导航 | 行高 56px + 胶囊圆角 9px + 整块主色 10% 底，信息密度低、选中态过重；分组职责重叠（系统管理 / 组织与权限并列，部门、岗位两处重复） | 行高 40px、每级缩进 16px、选中态浅底 + 左侧 3px 指示条、折叠态只留图标 + tooltip、分组按迁移后新 IA 排序 |
| 顶栏 | 8 类工具图标（租户切换、设置、全屏、搜索、字号、语言、邮件、铃铛）并列，尺寸 16/18 混用 | 只保留 搜索 / 通知 / 头像 三项，其余收进「⋯」溢出菜单 |
| 列表检索区 | 五种按钮色（primary/warning/success/danger plain）形成"彩虹工具栏"，禁用态呈粉色，图标与文字间距不一 | 三档按钮（主/次/危险）、控件等高 32px、标签右对齐统一宽度、禁用态灰不用粉 |

---

## 1. 设计原则（已定方向）

苹果式极简：**大留白、细线、克制单色、毛玻璃侧栏**。

1. 一个页面只有一种主色出现方式：选中态用浅底 + 指示条表达，不用整块色底。
2. 线条只用一档：分隔线 / 描边 1px，`rgba(0,0,0,0.06)`（深色 `rgba(255,255,255,0.08)`）。
3. 图标只有一套：统一图标库、统一 1.5px 线宽、统一尺寸，禁止线框与实心混用。
4. 垂直节奏以 4px 为基准刻度（见 `--ap-space-*`），导航行高固定 40px。
5. 侧栏与顶栏同参数毛玻璃（`saturate(180%) blur(20px)`），底色半透明。

---

## 2. 设计令牌（实施时新增到 `src/styles/var.css`）

| 令牌 | 目标值 | 说明 |
|---|---|---|
| `--nav-item-height` | `40px` | 一级 / 二级 / 三级行高一致 |
| `--nav-indent-step` | `16px` | 每级缩进 |
| `--nav-indent-base` | `16px` | 一级左内边距 |
| `--nav-icon-size` | `18px` | 菜单图标统一尺寸 |
| `--nav-icon-stroke` | `1.5px` | 线框图标线宽（图标库内部规格，选型时保证） |
| `--nav-icon-gap` | `10px` | 图标与文字间距 |
| `--nav-font-size` | `14px` | 一级与子级同号，一级 `font-weight: 500`，子级 `400` |
| `--nav-active-bg` | `color-mix(in srgb, var(--el-color-primary) 8%, transparent)` | 选中浅底 |
| `--nav-active-bar` | `3px × 18px, radius 2px` | 左侧指示条 |
| `--nav-hover-bg` | `rgba(0,0,0,0.04)`（深色 `rgba(255,255,255,0.06)`） | 悬停底 |
| `--nav-radius` | `8px` | 行圆角（取代当前 9px 胶囊） |
| `--nav-margin-x` | `8px` | 行左右外边距（与现有 8px 对齐） |
| `--nav-scrollbar-thumb` | `4px` 宽，`rgba(0,0,0,0.18)`，轨道透明 | 滚动条不占位 |
| `--topbar-icon-size` | `18px` | 顶栏工具图标统一尺寸 |
| `--topbar-hit` | `32px × 32px` | 点击热区 |
| `--topbar-gap` | `4px` | 相邻图标按钮外边距 |
| `--form-label-width` | `80px` | 检索区标签统一宽度（右对齐） |
| `--form-control-height` | `32px` | 输入 / 选择 / 日期控件等高 |
| `--form-input-width` | `240px` | 普通控件宽度 |
| `--form-input-width-lg` | `320px` | 日期范围控件宽度 |
| `--form-gap-x` | `16px` | 检索条件横向间距 |
| `--form-gap-group` | `16px` | 检索组与按钮组间距 |
| `--btn-gap-icon` | `4px` | 按钮内图标与文字间距 |
| `--btn-icon-size` | `14px` | 按钮内图标尺寸 |
| `--btn-radius` | `8px` | 按钮圆角 |
| `--hairline` | `1px solid rgba(0,0,0,0.06)` | 细线 |

---

## 3. 左侧导航（重点）

### 3.1 现状快照（代码事实）

| 项 | 现状 | 位置 |
|---|---|---|
| 渲染容器 | `ElMenu` 外包 `ElScrollbar`（侧栏已可滚动） | `src/layout/components/Menu/src/Menu.vue:433-439` |
| 行样式 | `border-radius: 9px; margin: 2px 8px`，胶囊 | `Menu.vue:602-611` |
| 悬停 | 文字色 9% 混色底 | `Menu.vue:636-643` |
| 选中 | `--left-menu-bg-active-color` = 主色 10% + `font-weight: 500` | `Menu.vue:645-654`、`src/styles/var.css:13` |
| 折叠选中 | 左侧 3px 主色短线（仅折叠态有） | `src/styles/apple-theme.scss:303-315` |
| 行高 | Element Plus 默认 `--el-menu-item-height: 56px`（未覆盖） | EP 默认 |
| 缩进 | EP 默认 `--el-menu-base-level-padding: 20px`，每级 `+20px` | EP 默认 |
| 图标 | `useRenderMenuTitle.tsx:11` 渲染 `<Icon>` 未传 size → 走 `Icon.vue` 默认 `16px`；EP 图标槽宽 `24px` | `src/components/Icon/src/Icon.vue:18` |
| 折叠宽度 | `--left-menu-min-width: 64px` / 展开 `200px` | `var.css:4,6` |
| 毛玻璃 | `.ap-sidebar` 已挂 `blur(20px)`，子元素底色透明 | `apple-theme.scss:291-301` |
| 一级分组（迁移后实测） | 首页 · 邮件中心 · 系统管理 · 工作流 · 组织与权限 · 报表管理 · 知识库管理 · ERP 系统 · MES 系统 | 2026-12-01 实测 DOM |

### 3.2 问题清单

| # | 现状问题 | 规范目标（带数值） | 涉及文件 |
|---|---|---|---|
| S1 | **图标风格混杂**：线框与实心混用（如 邮件中心 线框、系统管理 实心齿轮、组织与权限 实心人形、报表管理 线框时钟、知识库管理 实心书本），图标名存于 `system_menu.icon`，由后端菜单数据驱动 | 统一图标库（推荐 `ep:*` 全线框系列或统一换一套 1.5px 线宽的线性图标），实心图标一律替换；实施前先导出一级/二级菜单 `icon` 字段做全量清单，替换以菜单数据为主、前端兜底映射表为辅 | 后端 `system_menu.icon`（数据）、`src/components/Icon/src/Icon.vue`、建议新增 `src/utils/menuIconMap.ts`（兜底映射） |
| S2 | **图标尺寸不一**：菜单图标 16px，顶栏 18px，顶栏搜索 16px（`RouterSearch/index.vue:21` 未传 size），图标槽 24px | 菜单图标 `18px`；图标与文字间距 `10px`；所有导航图标在 `useRenderMenuTitle.tsx` 统一传 `size={18}` | `useRenderMenuTitle.tsx`、`Icon.vue`、`RouterSearch/index.vue` |
| S3 | **一级分组职责重叠**：「系统管理」（菜单/字典/消息/日志/地区）与「组织与权限」（用户/角色/部门/岗位）并列，同属后台管理；「邮件中心」为单叶一级；「部门管理」「岗位管理」同时出现在「组织与权限」与「ERP 系统 › 人力资源部」两处 | 分组按迁移后新 IA（以 01 菜单迁移映射表为唯一依据）：① 后台类（系统设置、组织、权限、日志）收为**一个**一级分组，内部二级划分「用户与权限 / 字典与菜单 / 日志审计 / 消息与公告」；② 单叶一级项一律并入所属域（邮件中心 → 协同办公 › 公告消息 › 邮件中心，`pathConstants.MAIL_CENTER` 目标值 `/office/message/mail-center` 即此意）；③ 部门/岗位只保留「人力资源」一处入口，「组织与权限」不再重复挂载（与 C8 验收「部门/岗位页位于人力资源下」一致） | 后端菜单数据（迁移脚本）、`src/router/pathConstants.ts`（随 C7 切值）、`src/store/modules/permission.ts`（菜单生成） |
| S4 | **选中态整块蓝底过重**：主色 10% 填满整行（圆角 9px 胶囊）+ 500 字重；折叠态却是 3px 短线，两态语言不一致 | 两态统一：浅底 `主色 8%` + 圆角 `8px` + **左侧 3px × 18px 指示条**（距行左边 0，垂直居中，圆角 2px）；文字用 `--left-menu-text-active-color`，字重 `500`；悬停底 `rgba(0,0,0,0.04)`；去掉现有 `.is-active` 的 `!important` 整块底色写法，改为令牌 | `Menu.vue:645-654、669-678`、`apple-theme.scss:303-315`、`var.css:13,19` |
| S5 | **展开箭头样式不一**：垂直态用 EP 默认 `el-sub-menu__icon-arrow`（12px 实心箭头，90° 旋转）；折叠态无箭头（走 popper）；水平态用 `el-sub-menu__hide-arrow` + 自绘 `overflow-fallback` | 统一为 12px 细线 chevron（与图标库同源、1.5px 线宽），闭合向右、展开向下，旋转过渡 `200ms ease`；折叠态 popper 内二级项右侧统一 chevron；水平态溢出折叠保留「⋯」但样式与 chevron 同色（`--nav-text-secondary`） | `Menu.vue:459-463、520-558`、新增样式作用于 `.el-sub-menu__icon-arrow`（`Menu.vue` scoped 或 `apple-theme.scss`） |
| S6 | **行高无统一规格**：EP 默认 56px + 行外边距 2px = 60px 节奏，信息密度低，9 个一级分组已超一屏 | 行高 `40px`（一级/二级/三级一致）；一级项 `font-weight: 500`，子级 `400`；行左右外边距 `8px`；垂直节奏 40 + 2（间距）| `Menu.vue:602-611`（覆盖 `--el-menu-item-height`、`--el-menu-sub-item-height`） |
| S7 | **缩进无统一规格**：基础 20px + 每级 20px，二级项文字起点随图标槽宽度漂移；EP 图标槽 24px 与图标 16px 不匹配 | 每级缩进 `16px`；一级左内边距 `16px`，图标槽固定 `18px` + 间距 `10px`，二级文字起点 = 一级文字起点（对齐），三级再 +16px | `Menu.vue`（覆盖 `--el-menu-base-level-padding`、`--el-menu-level-padding`、`--el-menu-icon-width`） |
| S8 | **折叠态**：64px 宽，图标 16px 居中无 tooltip 规范（依赖 EP 默认 tooltip，无延迟/偏移约束）；折叠态选中底色用 `--left-menu-collapse-bg-active-color`（10%）与展开态不一致 | 折叠宽 `64px` 不变；只留图标（18px）居中；tooltip 统一：延迟 `200ms`、偏移 `8px`、圆角 `8px`、字号 `12px`；折叠态选中 = 3px 指示条 + 浅底 `8%`，与展开态同一令牌 | `Menu.vue:669-678`、`var.css:6,19`、`apple-theme.scss:303-315` |
| S9 | **分组顺序**：现为 首页·邮件中心·系统管理·工作流·组织与权限·报表管理·知识库管理·ERP·MES，后台类前置、业务域靠后 | 按迁移后新 IA 排序，原则：工作台 → 业务域（ERP / MES / 质量管理 …按 01 映射表）→ 协同办公 → 后台管理（唯一一个）→ 报表/知识库按映射表归位。**顺序以后端迁移脚本写入的 `sort` 字段为唯一来源**，前端不做排序逻辑 | 后端 `system_menu.sort`、`src/store/modules/permission.ts` |
| S10 | **侧栏滚动**：已用 `ElScrollbar`，但 EP 默认 6px 滑块且暗色主题下轨道可见，滚动时占位感明显 | 滚动条 `4px`、轨道透明、滑块 `rgba(0,0,0,0.18)`，hover 时 `0.28`；`overflow: overlay` 语义（不占布局宽度，`scrollbar-gutter` 不保留）；一级分组底部留白 `16px` | `Menu.vue:433-439`（`ElScrollbar` 的 `view-class`/`wrap-class` 加自定义类）、`apple-theme.scss` |
| S11 | **毛玻璃**：`.ap-sidebar` 已磨砂，但右侧无边线、浅色主题下与内容区分界不清 | 右侧 `1px` 细线 `rgba(0,0,0,0.06)`；深色主题 `rgba(255,255,255,0.08)`；底色与顶栏同为 `rgba(245,245,247,0.8)` 不再叠色 | `apple-theme.scss:291-301`、`var.css:9` |

### 3.3 侧栏规范汇总（实施验收口径）

```
行高 40px · 一级左内边距 16px · 每级缩进 16px · 图标 18px/1.5px 线宽 · 图标-文字间距 10px
选中：主色 8% 浅底 + 圆角 8px + 左侧 3px×18px 指示条（两态一致）· 悬停：rgba(0,0,0,0.04)
折叠：64px 只留图标 + tooltip(200ms/8px) · 分组顺序 = 后端 sort（新 IA）
滚动：ElScrollbar 4px 滑块、轨道透明、不占位 · 侧栏：blur(20px) + 右侧 1px 细线
```

### 3.4 实施步骤（C 期关项后）

1. 导出一级/二级菜单 `icon` 清单，确定图标库与替换表（S1，数据侧为主）。
2. `var.css` 新增 §2 令牌；`Menu.vue` 删除现有胶囊/`!important` 写法，改为令牌驱动（S4–S8）。
3. `apple-theme.scss` 合并折叠态指示条规则到通用 `.is-active::before`（S4/S8），加细线与滚动条规则（S10/S11）。
4. 菜单分组/排序由后端脚本落地后，前端只验证渲染（S3/S9），不改路由与权限指令。
5. 验收：在 1280 / 1440 / 1920 三档宽度下，一级项数 ≤ 10 时无滚动；选中态截图像素对比；折叠/展开切换无文字抖动。

---

## 4. 顶栏

### 4.1 现状快照

`src/layout/components/ToolHeader.vue:87-118` 从左到右并列：租户切换（有权限者）· 项目设置（超管）· 全屏 · 路由搜索 · 字号（超管）· 语言（超管）· 邮件通知 · 站内信铃铛 · 头像。左侧为折叠按钮 + 面包屑（`Breadcrumb.vue`）。

### 4.2 问题清单

| # | 现状问题 | 规范目标（带数值） | 涉及文件 |
|---|---|---|---|
| T1 | **工具图标过多过密**：8 类并列，其中 3 类仅超管可见、1 类按权限，普通用户仍见 5 个；语义重复（邮件 + 铃铛都是"通知"） | 顶栏常驻 **3 项**：① 搜索（快捷键 `⌘/Ctrl + K`）② 通知（邮件 + 站内信合并为一个铃铛，红点数字取两者之和）③ 头像菜单。**收进「⋯」溢出菜单**：项目设置、全屏、字号、语言、租户切换（按原权限显隐）。溢出菜单：宽 `200px`、行高 `36px`、圆角 `12px`、阴影 `0 8px 24px rgba(0,0,0,0.12)` | `ToolHeader.vue`、`src/components/MailNotify/MailNotify.vue`、`src/layout/components/Message/src/Message.vue`、新增 `src/layout/components/ToolHeaderOverflow/` |
| T2 | **尺寸与间距不一**：设置/全屏/铃铛/邮件 18px，搜索 16px；`custom-hover` 在 `uno.config.ts:8-29` 定义为 `padding: 0 10px` 的弹性热区，宽度随内容伸缩、无固定热区尺寸，各组件自行挂类 | 图标统一 `18px`；点击热区固定 `32×32px`、圆角 `8px`；相邻间距 `4px`；悬停底 `rgba(0,0,0,0.04)`；图标颜色统一 `--top-header-text-color` | `RouterSearch/index.vue:21`、`Screenfull.vue:29`、`Message.vue:70`、`MailNotify.vue:7`、`uno.config.ts:8-29` |
| T3 | **面包屑层级与当前页高亮**：分隔符 `/`；末级用 `--el-text-color-placeholder`（最浅灰），当前页反而最弱；可选图标 + 文字；层级无上限 | 分隔符改 12px chevron `rgba(0,0,0,0.3)`；祖先级 `13px / #6e6e73`，**当前页 `13px / #1d1d1f / weight 500`**；层级 ≥ 4 时折叠中间层为「…」（保留首尾）；面包屑图标默认关闭；< md 仍隐藏 | `Breadcrumb.vue:82-87、95-130`、`app store breadcrumbIcon` |
| T4 | 标签页（TagsView）与面包屑同时存在，顶部信息重复 | 本期不动；C 期后评估"标签页保留、面包屑缩短为一层（仅当前页）" | `TagsView/src/TagsView.vue` |

### 4.3 保留与收起清单

| 保留在顶栏 | 收进「⋯」溢出菜单 |
|---|---|
| 搜索（⌘K） | 项目设置（超管） |
| 通知（邮件 + 站内信合并） | 全屏 |
| 头像菜单 | 字号（超管） |
| | 语言（超管） |
| | 租户切换（`system:tenant:visit`） |

---

## 5. 列表页检索区（样本：`src/views/system/user/index.vue:10-103`）

### 5.1 现状问题

| # | 现状问题 | 规范目标（带数值） | 涉及文件 |
|---|---|---|---|
| F1 | **标签宽度与对齐**：`label-width="68px"`，内联表单，标签随字数伸缩，"登录账号 / 部门 / 状态 / 创建时间"四个标签起点参差 | 标签统一宽度 `80px`、**右对齐**、与控件间距 `8px`；字数 > 4 的标签改短语或折行不拉伸 | `user/index.vue:15`，建议抽成共用 `SearchForm` 规范（见 §5.2） |
| F2 | **控件高度**：输入/选择/日期走全局尺寸（默认 32px），但树选择、日期范围在不同尺寸设置下高度随 `SizeDropdown` 变化，与按钮可能不等高 | 检索区控件**锁定 32px**（不随全局 size 变化）；输入宽 `240px`，日期范围 `320px`；圆角 `8px` | `user/index.vue:18-63`、`apple-theme.scss`（`.el-input__wrapper` 等统一） |
| F3 | **按钮五色**：搜索（default）· 重置（default）· 新增（primary plain）· 导入（warning plain）· 导出（success plain）· 批量删除（danger plain），同一行五种颜色 | **三档**：主按钮（每页 ≤ 1 个，实心主色：新增）· 次按钮（default 描边灰：搜索、重置、导入、导出）· 危险按钮（红色文字、无底：批量删除）。统一：高 `32px`、圆角 `8px`、内边距 `0 14px`、字号 `14px`、图标 `14px` + 间距 `4px` | `user/index.vue:65-102`、`apple-theme.scss`（按钮全局覆盖） |
| F4 | **禁用态用粉色**：`danger plain` 按钮禁用时 EP 渲染粉底粉字（批量删除未选中时） | 禁用态统一：文字 `#c7c7cc`、底透明、边 `#e5e5ea`、无粉/无红；悬停无变化 | `apple-theme.scss`（覆盖 `.el-button.is-plain.is-disabled`、`.el-button--danger.is-plain.is-disabled`） |
| F5 | **间距不规范**：搜索与重置无固定间距，按钮组与检索条件之间无组间距；图标与文字空格写法不一（`<Icon/> 新增` 有空格、`导出` 无） | 检索条件横向间距 `16px`；**搜索与重置间距 `8px`**；按钮组与检索条件间距 `16px`；图标-文字统一 `4px`，模板内不再手写空格 | `user/index.vue:65-102` |
| F6 | 检索区与表格各自一个 `ContentWrap`；检索区宽度变化时按钮换行位置随机（实测 917px 视口时表单折成三行，按钮落在第三行中间） | 检索区单行 ≥ 1200px；< 1200px 时按钮组整体换行到左侧起点，不允许在按钮中间断行 | `user/index.vue:9-104`、`src/components/ContentWrap` |

### 5.2 规范化建议（实施期）

- 抽 `SearchForm` / `SearchFormItem` 两个薄封装（仅样式与布局，不改业务字段），让"标签宽度、控件高度、按钮档位、间距"由封装统一提供，业务页只写字段。
- 按钮档位用 `type` + 全局样式实现，不新增组件 prop；危险按钮统一写法 `plain` + 自定义类 `ap-btn-danger-text`。
- 禁用态覆盖放在 `apple-theme.scss` 全局，避免逐页覆盖。

---

## 6. 实施约束

1. **不改路由、不改权限**：所有改动限于样式层；`v-hasPermi` / `checkPermi` 逻辑保持原样（如 T1 溢出菜单的显隐仍复用 `isSuperAdmin` / `hasTenantVisitPermission`）。
2. **菜单数据驱动为主**：S1/S3/S9 的根因在菜单数据（`icon` / 父子关系 / `sort`），前端只做兜底与渲染，不在前端硬编码排序或分组。
3. **深色主题同口径**：每个令牌给出深色值（§2 已标注），实施时在 `.dark` 下覆盖。
4. **范围**：本文档只覆盖左侧导航、顶栏、列表检索区三类；表格列宽、表单弹窗、详情页另立审计。
5. **验收以截图像素对比为准**：选中态、行高、缩进、按钮档位各一张对照图，数值与 §2 令牌一致。

---

## 附录 A · 实测记录（2026-12-01）

- 侧栏一级项（迁移后）：首页、邮件中心、系统管理、工作流、组织与权限、报表管理、知识库管理、ERP 系统、MES 系统。
- 「系统管理」二级：菜单管理、字典管理、消息中心、审计日志、地区管理。
- 「组织与权限」二级：用户管理、角色管理、部门管理、岗位管理。
- 「ERP 系统 › 人力资源部」二级：员工管理、部门管理、岗位管理、考勤打卡、考勤月报、薪酬核算。
- 展开态选中「用户管理」（1067px 视口截图）：整块浅蓝底 + 9px 圆角胶囊，无指示条；折叠态（1000px 视口截图）选中「首页」为浅蓝圆角块。
- 用户管理页检索区：917px 视口时表单折成三行；批量删除禁用态为粉色。

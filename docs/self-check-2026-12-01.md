# 前端夜间任务深度自查报告（2026-12-01）

> 范围：`tuopu-ui` main 夜间任务产出的 Part A（`a56e267`）/ Part B（未提交预案）/ Part C（`133a571` + 自查修正 `3d29a20`）。
> 口径：全程**不登录**、无滑块；只报告、不扩修；文档缺要素当场补齐（见 §4）。
> 自查 HEAD：`3d29a20`；自查产物目录：`D:\App\AI\WorkBuddy\data\2026-12-01-01-04-04\`（仓库外，不随提交）。
> 工具：vue-tsc 3.2.8 / TypeScript 6.0.3 / eslint 10.3.0 / Node 22.23.4 / pnpm 9.15.9 / Chrome 158 无头。

## 0. 结论摘要

| 项 | 结论 |
|---|---|
| Part A | A1 修复真实有效且调用链完整；A2 结论成立但原文表述需加限定（见 §1.2）；A3 四文件删除与 git 记录逐一对位；A4 十行版本与 package.json 全部对位 |
| 类型 | vue-tsc **31 条**（基线 32），文件+错误码集合**零新增**，减少项 = `user/index.vue TS2304`；**全仓无任何行号位移** |
| 规范 | eslint 全仓 1847 文件：**10 error / 3 warning**，全部为存量（今晚改动文件 0/0） |
| Part B | 对照表 21 键 + DEV_SALE_REFUND 与后端导出**逐键 0 不一致**；.patch 与对照表一致；**未 apply**，常量三文件与 `6814e2c` 逐字节相同 |
| Part C | 21 条问题行三要素齐全；**发现 1 处必须修**（数据口径：迁移前观察被标为迁移后，S3/S6/S9 现状过期）→ 已在 `3d29a20` 修正 |
| 仓库 | 干净、与 origin/main 一致、`.env.local` 未跟踪未提交 |
| 冒烟 | 登录页正常渲染、无 error；根路径与 `/index` 未登录被守卫正确重定向到登录页；**首页需登录，本轮未验** |

问题分级：**必须修 1（已修）/ 建议 9 / 存疑 4**，明细见 §7。

---

## 1. Part A 复核（提交 `a56e267`）

### 1.1 A1：`handleUnlock` 定义移入 `<script setup>`

文件：`src/views/system/user/index.vue`。

| | 修复前（`6814e2c`） | 修复后（`HEAD`） |
|---|---|---|
| `<script setup>` 范围 | 228–432 行 | 228–439 行 |
| `handleUnlock` 定义位置 | **434–439 行，位于 `</script>`（432）之后** → 不属于任何块，运行时不存在 | **427–432 行，位于 `handleRole` 之后、`onMounted` 之前** |
| vue-tsc | `index.vue(364,7): TS2304 Cannot find name 'handleUnlock'` | 无 |

修复后关键行（原文）：

```
427  /** 拓普定制：解锁登录锁定的账号（密码连续错误 3 次被锁） */
428  const handleUnlock = async (row: UserApi.UserVO) => {
429    await message.confirm('确认解锁账号「' + row.username + '」的登录锁定吗？')
430    await UserApi.unlockAccount(row.username)
431    message.success('已解锁')
432  }
...
439  </script>
```

调用链（全部在 HEAD 核对）：
模板 169 行 `@command="(command) => handleCommand(command, scope.row)"` → 模板 199 行 `command="handleUnlock"`（`el-dropdown-item`）→ 355 行 `handleCommand` → 363–364 行 `case 'handleUnlock': handleUnlock(row)` → 428 行定义 → `src/api/system/user/index.ts:103-105` `unlockAccount`（`PUT /system/auth/unlock-login`）。
diff 仅 +7/−6 行，函数体、调用点、模板均未改动。`git show a56e267 --stat`：该文件 `13 ++++++-----`。
说明：`handleCommand`（355 行）在文本上先于 `handleUnlock`（428 行）出现，但调用发生在运行时（setup 执行完毕后），不构成 TDZ 问题；eslint `no-use-before-define` 未报。

### 1.2 A2：全仓同型扫描——方法与命中

**命令**：`node scan-outside-script.mjs <repo> <repo>/src`（脚本存仓库外产物目录，不入仓）。

**方法**：用项目自带 `vue/compiler-sfc` 的 `parse()` 取每个 SFC 的顶层块（template / script / scriptSetup / style / custom）范围并扩到开闭标签，文件其余部分剔除 HTML 注释、`//`、`/* */` 与纯标签行后，剩余非空即报：含 `const/let/var/function/class/export/import` 标 `[DEF]`，否则 `[CODE]`。另报 `[B]` 普通 `<script>` 与 `<script setup>` 并存、`[C]` 仅普通 `<script>`。

**扫描范围**：`src/` 下 **1000 个 `.vue`**（全仓排除 node_modules 亦为 1000，无遗漏），SFC 解析错误 0。

**命中清单（本次重跑，与夜间一致）**：

| 类别 | 数量 | 判定 |
|---|---|---|
| `[DEF]` 块外残留定义（与 A1 同型） | **0** | 无需编辑 |
| `[CODE]` 块外残留 | 80 | **全部为单行空标签 `<style scoped lang="scss"></style>` 的扫描器误报**（机械核对：非空样式标签模式 0 条）。原文「0 条」指的是真实残留，表述上应加此限定 |
| `[B]` 双 script 块 | 2 | `DiyEditor/index.vue`、`DiyEditor/components/ComponentContainer.vue`，普通块只做 `components` 注册，合法 |
| `[C]` 仅普通 `<script>` | 10 | `DictTag/Form/Highlight/Table/Verify/Breadcrumb/Menu/TabMenu/ToolHeader/Layout`，Options API 组件，非同型 |

**自检**：对 `a56e267^` 版 `user/index.vue` 运行扫描器命中 `[DEF]`，确认扫描器能捕获 A1。

**本次自查补充的方法学缺口（见 §7 存疑-1）**：任务 A2 还包括「模板引用了却根本未定义」。tsconfig 未开 `strictTemplates`，vue-tsc 对模板中未定义标识符**不保证报 TS2304**；夜间扫描器也不直接覆盖此类。本次新增只读补充扫描 `scan-template-undefined.mjs`：`compileScript` 取 `bindingMetadata` → `compileTemplate` 时 setup 已知绑定编译为 `$setup.x`、未知落为 `_ctx.x`，收集 `_ctx.<name>`（剔除 `$` 内置与 JS 全局）。结果：**988 个 script-setup 文件，模板未定义引用 0 个**。合成样本自检：`{{ undefinedThing }}` 与 `@click="notDefinedFn"` 均命中，`okVar` 与 `$t` 不误报。

### 1.3 A3：4 个 `.bak` 删除与 git 记录对位

| 文件（均为 git 跟踪，来源均为初始快照 `f054f65`） | `a56e267` numstat | 原 blob 行数 | 正式对应物（存在） |
|---|---|---|---|
| `src/api/mes/cal/plan/team.ts.bak` | 0 / 31 | 31 | `plan/team/index.ts` |
| `src/api/mes/cal/shift/index.ts.bak` | 0 / 37 | 37 | `plan/shift/index.ts` |
| `src/api/mes/dv/checkplan/machinery.ts.bak` | 0 / 32 | 32 | `checkplan/machinery/index.ts` |
| `src/api/mes/dv/checkplan/subject.ts.bak` | 0 / 33 | 33 | `checkplan/subject/index.ts` |

删除行数与原文件行数逐一对位；全仓 import 均解析到目录模块，`.bak` 无引用。仓库仍跟踪一个扩展名不同的备份 `src/router/modules/remaining.ts.bak_topu`（不在 A3 口径内，已在 Part B 风险 R4 列出）。

### 1.4 A4：README 与 package.json 对位

| README 行 | 项 | README 新值 | package.json | 对位 |
|---|---|---|---|---|
| 12 | node / pnpm | `>= 20.19.0` / `>= 8.6.0` | `engines.node` `>= 20.19.0`、`engines.pnpm` `>=8.6.0` | ✓ |
| 41 | Vue | 3.5.34 | `vue` 3.5.34 | ✓ |
| 42 | Vite | 8.1.4 | `vite` 8.1.4 | ✓ |
| 43 | Element Plus | 2.13.7 | `element-plus` 2.13.7 | ✓ |
| 44 | TypeScript | 6.0.3 | `typescript` 6.0.3 | ✓ |
| 45 | pinia | 3.0.4 | `^3.0.4` | ✓ |
| 46 | vueuse | 14.3.0 | `@vueuse/core ^14.3.0` | ✓ |
| 47 | vue-i18n | 11.4.0 | `vue-i18n` 11.4.0 | ✓ |
| 48 | vue-router | 5.0.6 | `vue-router` 5.0.6 | ✓ |
| 49 | unocss | 66.6.8 | `unocss ^66.6.8` | ✓ |
| 50 | iconify | 5.0.1 | `@iconify/vue ^5.0.1` | ✓ |
| 51 | wangeditor | 5.7.0 | `@wangeditor-next/editor ^5.7.0` | ✓（数值）；标签与链接仍为旧名 `wangeditor` / www.wangeditor.com，见 §7 建议-1 |

第 29 行「Vite4」→「Vite」。README 中无其他版本字样残留（已 grep）。

---

## 2. 类型与规范

### 2.1 vue-tsc 重跑（`pnpm ts:check`，产物 `selfcheck-vue-tsc.txt` / `selfcheck-fingerprint.txt`）

- 结果 **31 条**，基线 **32 条**。
- 「文件 + 错误码」集合比对：**新增 0**；减少 1 = `src/views/system/user/index.vue | TS2304`（即 A1 目标）。多重集逐项计数完全一致（如 `ai/knowledge/knowledge/index.vue|TS2339` 3 条、`MessageList.vue|TS6133` 2 条等）。
- 行/列级位移：对 32→31 条完整指纹做 diff，**唯一差异就是被删除的那一行**，其余 31 条行号列号全部不变——被移动的函数位于 424 行之后，而该文件剩余的 TS6133 位于更前。
- 环境说明：命令结束时沙箱按安全策略拦截了 pnpm 收尾阶段触发的 `wmic.exe`（与夜间基线时相同）；vue-tsc 自身已以 `exit=1`（存在类型错误时的预期码）正常结束并输出 `ELIFECYCLE` 收尾行，输出完整，未重试该程序。

### 2.2 eslint 全仓（`eslint ./src -f json`，不走缓存，产物 `selfcheck-eslint-full.json`）

- **1847 个文件；10 error / 3 warning / 0 fatal；分布在 8 个文件**，全部为今晚未触碰的存量。
- 规则分布：`vue/html-self-closing` 10（全部 error）、`vue/v-on-event-hyphenation` 1、`vue/first-attribute-linebreak` 1、无用 `eslint-disable` 指令 1。
- 文件：`layout/components/AiFloatBall/index.vue`(E3)、`views/ai/chat/index/components/conversation/ConversationList.vue`(E1)、`.../message/ConversationOutline.vue`(E2)、`.../message/MessageList.vue`(W1)、`views/erp/purchase/order/index.vue`(W1)、`views/mes/home/HomeKpiCards.vue`(E2)、`views/mes/home/index.vue`(E2)、`types/auto-imports.d.ts`(W1)。
- **今晚改动的 src 文件单独结果**：`src/views/system/user/index.vue` **0 error / 0 warning**（今晚另一改动 `README.md` 与 `docs/*.md` 不在 `./src` 范围）。

---

## 3. Part B 复核（预案，未 apply、未提交）

数据源：`E:\xm\backup\rebuild-scripts\out\c-phase-work\c5-menu-paths.md`，mtime **02:02:19**（自夜间生成预案后未变），699 行表记录 = 文头「活跃节点 699」，同目录无 FAILED 文件、文内无 FAILED 字样。

### 3.1 对照表 21 键 + DEV_SALE_REFUND 逐键复对（脚本 `verify-partb-mapping.mjs`，产物 `selfcheck-partb-mapping.txt`）

对每键做双向查询：按声称 id 取行核对名称/类型/路径/状态；按新值路径查库内非按钮节点；按旧值查是否仍存在。**不一致项 0。**

| 键 | 旧 → 新 | 导出依据（核对结果） |
|---|---|---|
| HOME / ROOT / ERP_HOME | → `/workbench/home` | 736 首页·页面·启用，父 13519 工作台（目录）✓ |
| MAIL_CENTER | → `/office/message/mail-center` | 13488 邮件中心·页面·启用 ✓ |
| BPM_MANAGER_FORM | → `/office/bpm/manager` | 5001 流程管理·页面·启用；库内「流程表单」0 节点 ✓（待裁定 ②） |
| MES_QC_IPQC | → `/quality/inspection/ipqc` | 1142 **过程检验**·页面·启用；来料检验为 1136 `/quality/inspection/iqc` ✓（注释纠错成立） |
| INFRA_CODEGEN | 不变 | 库内「代码生成」0 节点 ✓（待裁定 ③） |
| AI_CHAT | 不变 `/ai/chat` | 792 小普智询·页面·启用（一级，sort 340）✓ |
| LOGIN / SOCIAL_LOGIN / REDIRECT / USER_PROFILE / DEMO_COMPONENTS | 不变 | 静态路由键，库内无节点属正常（对照表标注静态路由行号） |
| AUTH_REDIRECT / BIND / REGISTER / OAUTH_LOGIN_GITEE / PMS_KB_DOCUMENT_SHARE | 不变 | 库内 0、全仓无路由注册（R5） |
| MALL_HOME / CRM_BACKLOG / IOT_HOME | 不变 | 库内 0（本期不迁移） |
| DEV_SALE_REFUND | 删除 | 13533 退款单 `/finance/sale-refund` 启用；按钮 13534「确认退款完成」挂在 693 销售退货 `/sales/business/return` 下 ✓ |

关键声明复核：1347 MES 首页 `停用` ✓；13519 为目录 ✓；旧路径 `/mes/qc`、`/bpm/manager`、`/mail-center`、`/erp/home` 在库内活跃节点均为 0。

### 3.2 .patch 与对照表一致、未 apply

`c7-prep/c7-pathConstants.expected.patch`（`git apply --numstat`）：`pathConstants.ts +7/−13`、`remaining.ts +0/−12`、`permission.ts +0/−2`。
- 内容逐行核对：改值 6 键与对照表一致；INFRA_CODEGEN / AI_CHAT 不变；DEV_SALE_REFUND 常量 + 注释块删除；`remaining.ts` 删 233–244 行 B4 临时路由；`permission.ts` 删白名单 2 行。与对照表 §2「删除涉及 3 个文件」一致。
- **未 apply**：`git apply --check` 正向通过（= 尚未应用）；`-R` 反向检查失败（= 未被应用）。
- **无误混入**：`git log 6814e2c..HEAD -- pathConstants.ts remaining.ts permission.ts` 为空；`git diff --quiet 6814e2c HEAD -- <三文件>` 相同；工作区干净。

---

## 4. Part C 复核（`docs/sidebar-audit.md`）

**三要素机械校验**：21 条问题行（S1–S11、T1–T4、F1–F6）三列非空且「规范目标」含数值 → 修正前 **S3 / S9 / T4 三行缺数值**，修正后 **21/21**。

**代码行号核对**：文档引用的 38 处行号逐一 `sed -n` 核对，全部命中所述内容；EP 默认值 `--el-menu-item-height 56px` / `base-level-padding 20px` / `level-padding 20px` / `icon-width 24px` 与 `node_modules/element-plus/theme-chalk/el-menu.css` 一致。3.1「悬停 = 文字色 9% 混色」与源码 `Menu.vue:641` 一致（源码自身注释写 8%，是源码注释过期）。

**发现并当场修正（提交 `3d29a20`，只改文档）**：
1. **数据口径错误（必须修）**：3.1「一级分组（迁移后实测）」、S3 现状、S9 现状、附录 A 标注为「迁移后」，实际是 01:30 用迁移前登录态观察到的 DOM；迁移 02:00–02:02 才落地。S3 列出的三处「职责重叠」在迁移后导出里**已不存在**（`/org` 停用；用户/角色 → 系统管理 › 账号与权限；部门/岗位 → 人力资源唯一；邮件中心 → 协同办公 › 公告消息）。
2. S3 现状改为迁移后事实：活跃一级 **12** 个；「小普智询」为单叶一级页面；财务管理(0目录/4页面)、人力资源(0/5)、知识库管理(0/3) 一级下无二级；质量管理(2目录/1页面)、系统管理(4/7) **一级下目录与页面混挂**。目标补数值：单叶一级 = 0、一级下不混挂、活跃一级 ≤ 10。
3. S6 现状「9 个一级」→「活跃一级 12 个，仅一级项即 12 × 60 = 720px」；目标补「一级项总高 ≤ 420px」。
4. S9 现状改为迁移后 sort 实值序列（1…10、90、340；停用 20/300/320）；目标补「活跃一级 sort 连续步长 10、停用节点不占号段」。
5. T4 明确「本期不动（无实施性数值）」并给出评估口径（标签 ≥ 8 或视口 < 1440px 时面包屑缩为一层）。
6. 头部增加「数据口径」说明；附录 A 拆为 A.1 迁移前实测 / A.2 迁移后事实（含各一级下子节点统计）。
7. 基线行由 `a56e267` 改为 `133a571`（原文写的是 Part A 的 SHA，而 Part C 提交在其后）。

修正过程中自查到一个自身的数字错误并已更正：S3 初稿写「质量管理一级下 11 个目录 + 1 页面」，按导出机械统计实为 **2 目录 + 1 页面**，提交前已改。

---

## 5. 仓库状态

- `git status --short --branch` → `## main...origin/main`，工作区干净。
- `git rev-parse HEAD origin/main` → `133a571… = 133a571…`（自查开始时）；自查修正提交后为 `3d29a20`，随本报告一并推送。
- `.env.local`：`git ls-files --error-unmatch .env.local` → 不在索引；`.gitignore:12` 含 `.env.local`。
- 提交历史（`6814e2c^..HEAD`，作者 lxw）：

| SHA | 时间 | 说明 |
|---|---|---|
| `6814e2c` | 夜间前 | fix(B4)：退款建单弹窗「应退金额」改绑 totalPrice（夜间起点） |
| `a56e267` | 12-01 02:01:38 | Part A：用户页解锁函数移入 script setup；删 4 个 .bak；README 版本对齐 package.json |
| `133a571` | 12-01 02:05:48 | Part C：侧栏 / 顶栏 / 列表检索区视觉审计（只审计不改代码） |
| `3d29a20` | 本次 | Part C 自查修正：数据口径、S3/S6/S9 现状与数值、T4 标注 |
| （本报告） | 本次 | docs：深度自查报告 |

---

## 6. 运行冒烟（不登录）

dev：`pnpm dev`（`vite --mode env.local`，端口 80），`curl http://localhost/login` → HTTP 200。
浏览器：Chrome 158 `--headless=new`，临时 `--user-data-dir`，`--enable-logging=stderr` 捕获 CONSOLE 行，`--virtual-time-budget=15000` 等待 SPA 渲染。全新配置 = 无登录态。产物：`smoke/login.png`、`smoke/*.dom.html`、`smoke/*.console.log`。

| 页面 | 渲染 | 控制台 | 页面错误 |
|---|---|---|---|
| `/login` | ✓ 品牌头「拓普管理系统」、账号/密码输入、「记住我」、登录按钮、页脚版权；3 个 input、12 处 `el-input`、滑块组件节点存在；无 Vite 错误遮罩（截图 `smoke/login.png`，1440×900） | 4 条：`[vite] connecting/connected`、欢迎日志（`Logger.ts:56`）、**1 条 `[Vue Router warn]` next() 回调已弃用**（存量，`permission.ts` 守卫写法） | 0 |
| `/`（未登录） | 守卫重定向至登录页（DOM 含登录按钮） | 同上 + 第 2 条 Router warn（守卫两次经过） | 0 |
| `/index`（未登录，旧 HOME 值） | 守卫重定向至登录页 | 同上 | 0 |
| 首页（登录后） | **未验**——守卫要求登录，夜间任务不登录；留待 C6/C8 真实登录时验 | — | — |

stderr 另有 2 条 Chrome 自身 `external_registry_loader_win.cc` ERROR（扩展注册表），与页面无关。
工具说明：全局 `agent-browser` CLI 在本沙箱中 `open`/`get url` 两次使命令链异常退出（无回显、SIGTERM），`close --all` 后重试仍失败，未再重试，改用 Chrome 无头。

---

## 7. 问题分级清单（只报告，不扩修）

### 必须修（1，已修）
| # | 问题 | 处置 |
|---|---|---|
| 必-1 | `sidebar-audit.md` 把迁移前观察标为「迁移后」，S3/S6/S9 现状与迁移后导出不符 | 已在 `3d29a20` 修正（§4） |

### 建议（9）
| # | 位置 | 问题 | 建议 |
|---|---|---|---|
| 建-1 | `README.md:51` | wangeditor 行数值正确，但标签仍为 `wangeditor` 并链到 www.wangeditor.com；实际包为 `@wangeditor-next/editor` | 下次文档轮改标签与链接 |
| 建-2 | `.env`（**已跟踪**，所有模式的基础） | 含 `VITE_APP_DEFAULT_LOGIN_USERNAME/PASSWORD`，登录页在全新浏览器中预填 `admin` + 掩码密码（`LoginForm.vue:103-105` 读取）；`.env.prod` 未覆盖 | 生产构建前确认 `.env.prod` 覆盖为空，或把默认值移出已跟踪文件 |
| 建-3 | `src/permission.ts` 守卫 | Vue Router warn：`next()` 回调已弃用（冒烟每次导航 1 条） | 改为返回值写法（C 期后） |
| 建-4 | `src/layout/components/Menu/src/Menu.vue:636` | 源码注释写「8% 混色」，实际 9% | 顺手改注释 |
| 建-5 | eslint 存量 | 10 error / 3 warning，8 个文件（§2.2） | 单独一轮 `lint:eslint` 清理，不混入功能提交 |
| 建-6 | `src/router/modules/remaining.ts.bak_topu` | git 跟踪的备份文件 | 下次清理轮删除（Part B 风险 R4） |
| 建-7 | `c7-prep/*.expected.patch` | HOME / ROOT / ERP_HOME 的注释仍写「目标 `/workbench`」而值改为 `/workbench/home`；MES_QC_IPQC 顺带改了注释（来料→过程），超出「只改值」字面口径 | 主审裁定 C7 是否保留注释修正；若保留，三处注释同步改为 `/workbench/home` |
| 建-8 | `a56e267` 提交说明 | 「A2 顶层块外残留代码 0 条」未提及 80 条空 style 标签误报（结论无误，表述可更精确） | 已在本报告 §1.2 补充说明，不改历史提交 |
| 建-9 | 补充扫描器 | `scan-template-undefined.mjs` 行号定位对 `@click="..."` 形式返回 -1（正则排除了引号前缀） | 仅影响产物行号提示，不影响命中；需要时修正正则 |

### 存疑（4）
| # | 事项 | 说明 |
|---|---|---|
| 疑-1 | 「模板引用未定义」的覆盖边界 | 夜间扫描器不覆盖此类，vue-tsc 因未开 `strictTemplates` 也不保证覆盖；本次补充扫描 0 命中，但它只处理带 `<script setup>` 的 988 个文件，10 个纯 Options API 文件与 2 个双 script 文件未覆盖；另 `strictTemplates` 是否开启由主审裁定（开启可能引入新错误） |
| 疑-2 | 迁移时序 | 后端 C5 文件（grant-stdout / cache-keys / 导出）时间戳 02:00–02:02，晚于 01:10 的开工令；01:30 旧态看到的「组织与权限 / ERP / MES」仍启用。明日 C6/C8 必须以当前库状态重新登录验证 |
| 疑-3 | `A1` 前置声明式写法 | `handleCommand` 文本上先于 `handleUnlock`，运行时无问题；若团队约定「被调用者先于调用者」可再调整顺序（纯风格，不建议为此再提交） |
| 疑-4 | 冒烟范围 | 「首页」在未登录态不可达，本轮只验证了登录页与守卫；首页渲染、迁移后菜单渲染需登录后验 |

---

## 附：产物与复现

产物目录 `D:\App\AI\WorkBuddy\data\2026-12-01-01-04-04\`：
`c7-baseline-vue-tsc.txt`、`c7-baseline-fingerprint.txt`（基线）；`selfcheck-vue-tsc.txt`、`selfcheck-fingerprint.txt`（重跑）；`selfcheck-eslint-full.json`；`a2-scan-result-rerun.txt`（块外扫描）；`a2-template-undefined-result.txt`（补充扫描）；`selfcheck-partb-mapping.txt`（逐键复对）；`c7-prep/`（预案与 .patch）；`smoke/`（冒烟）。
脚本（均只读、仓库外）：`scan-outside-script.mjs`、`scan-template-undefined.mjs`、`verify-partb-mapping.mjs`、`gen-c7-patch.mjs`。

```
pnpm --dir E:/xm/tuopu-ui ts:check                       # 类型
node eslint.js ./src -f json -o out.json                # 规范（无缓存）
node scan-outside-script.mjs E:/xm/tuopu-ui E:/xm/tuopu-ui/src
node scan-template-undefined.mjs E:/xm/tuopu-ui E:/xm/tuopu-ui/src
node verify-partb-mapping.mjs
git apply --check c7-prep/c7-pathConstants.expected.patch   # 预期通过 = 未 apply
```

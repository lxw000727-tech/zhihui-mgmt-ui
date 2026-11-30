# B3 路径常量集中化 —— 调用点清单 / 白名单规则 / 反向验证归档

> 范围：`src/router/pathConstants.ts`（单一来源）+ `scripts/check-route-paths.mjs`（静态校验）+ `scripts/route-paths.whitelist.json`（豁免）。
> 口径：**只集中化、不改值**——每个常量值 = 改造前（`f054f65`）的旧 fullPath，行为零变化。
> 本文档归档于 B 期第一轮补验（HEAD `44fa0e4`），行号以该提交为准。

---

## 0. 校验基线（归档时实测）

| 项目 | 结果 |
| --- | --- |
| `pnpm check:route-paths` | **exit=0**；常量 21 个（分隔符语义值 1 个仅按导航上下文识别），扫描文件 1804 个；`'/'` 仅作分隔符/拼接基串的行 84 行（不视为跳转） |
| 豁免命中 | 100 处（api/ 35、router/modules/ 27、components/AppLinkInput/ 37、config/axios/service.ts 1、views/Redirect/Redirect.vue 0） |
| `pnpm ts:check` | 34 个错误（基线 34，新增 0） |
| 21 常量值 vs `f054f65` 原字面量 | 21/21 一致（详见 §1.3） |

---

## 1. ROUTE_PATH 常量（21 个）

### 1.1 常量表（旧值 = 当前值；「目标」列仅供导航迁移实施期一次性改值）

| # | 常量 | 当前值（= 旧 fullPath） | 目标 fullPath | 引用数 |
| --- | --- | --- | --- | --- |
| 1 | `HOME` | `/index` | `/workbench`（01 §3 新建） | 2 |
| 2 | `ROOT` | `/` | 不变 | 11 |
| 3 | `LOGIN` | `/login` | 不变 | 9 |
| 4 | `SOCIAL_LOGIN` | `/social-login` | 不变 | 1 |
| 5 | `AUTH_REDIRECT` | `/auth-redirect` | 不变 | 1 |
| 6 | `BIND` | `/bind` | 不变 | 1 |
| 7 | `REGISTER` | `/register` | 不变 | 1 |
| 8 | `OAUTH_LOGIN_GITEE` | `/oauthLogin/gitee` | 不变 | 1 |
| 9 | `PMS_KB_DOCUMENT_SHARE` | `/pms/kb/document/share` | 不变 | 1 |
| 10 | `REDIRECT` | `/redirect` | 不变（框架机制） | 2 |
| 11 | `USER_PROFILE` | `/user/profile` | 不变 | 2 |
| 12 | `MAIL_CENTER` | `/mail-center` | `/office/message/mail-center` | 2 |
| 13 | `BPM_MANAGER_FORM` | `/bpm/manager/form` | 协同办公 › 流程中心（路径以实施为准） | 1 |
| 14 | `INFRA_CODEGEN` | `/infra/codegen` | 系统管理（路径以实施为准） | 1 |
| 15 | `MES_QC_IPQC` | `/mes/qc/ipqc` | `/quality/inspection/ipqc` | 1 |
| 16 | `DEMO_COMPONENTS` | `/__demo/components` | 不变（仅 DEV 注册） | 1 |
| 17 | `MALL_HOME` | `/mall/home` | 上游默认模块，本期不迁移 | 1 |
| 18 | `AI_CHAT` | `/ai/chat` | 独立模块（路径以实施为准） | 1 |
| 19 | `ERP_HOME` | `/erp/home` | `/workbench`（裁定 ⑮：用 736，1347 停用） | 1 |
| 20 | `CRM_BACKLOG` | `/crm/backlog` | 上游默认模块，本期不迁移 | 1 |
| 21 | `IOT_HOME` | `/iot/home` | 上游默认模块，本期不迁移 | 1 |

> 说明：`ROOT`（`/`）既是根路由，又是全站通用的路径分隔符 / 拼接基串（cron 表达式、文件名切分、`pathResolve` 基串等），纯值匹配无判别力，故**不参与 R1/R2**，只在 R3-c 以「导航上下文」识别。

### 1.2 类型

```ts
export type RoutePathKey = keyof typeof ROUTE_PATH
export type RoutePath = (typeof ROUTE_PATH)[RoutePathKey]
```

### 1.3 常量值与 `f054f65` 原字面量的一致性核验（21/21）

核验方法：取 `git diff f054f65 HEAD -- src/`，把每条 `+…ROUTE_PATH.X` 行与同一 hunk 内被替换的 `-` 行配对，检查原字面量等于 X 的当前值；模板字符串场景（原字面量在反引号内）逐个人工核对原文。

| 常量 | 核验结论 | 原文位置（`f054f65`） |
| --- | --- | --- |
| `HOME` | 一致 | `UserInfo.vue:47` `replace('/login?redirect=/index')` |
| `ROOT` | 一致 | 10 个文件、11 行（`Logo.vue` `to="/"`、`Home/Index.vue` `url: '/'`、`LoginForm/MobileForm/RegisterForm/SocialLogin` `redirect.value = '/'`、`Error/403|404|500` `push('/')`、`permission.ts` `next({ path: '/' })`） |
| `LOGIN` | 一致 | `permission.ts`、`LockPage.vue`、`UserInfo.vue`、`SocialLogin.vue:311`、`LoginForm.vue:189`、`RegisterForm.vue:206`（后三者为模板串 `'/login?redirect='`） |
| `SOCIAL_LOGIN` / `AUTH_REDIRECT` / `BIND` / `REGISTER` / `OAUTH_LOGIN_GITEE` / `PMS_KB_DOCUMENT_SHARE` | 一致 | `permission.ts` whiteList |
| `REDIRECT` | 一致 | `useTagsView.ts:42` `path: '/redirect' + path`；`Breadcrumb.vue:70` `startsWith('/redirect/')` |
| `USER_PROFILE` | 一致 | `UserInfo.vue` `push('/user/profile')`；`UserSocial.vue:80` `'/user/profile?'` |
| `MAIL_CENTER` / `BPM_MANAGER_FORM` / `INFRA_CODEGEN` / `MES_QC_IPQC` | 一致 | `MailNotify.vue`（2 处）/ `bpm/form/editor` / `infra/codegen/EditTable` / `mes/pro/feedback` |
| `DEMO_COMPONENTS` | 一致 | **不在 `f054f65`**（B2 新增）；字面量来源为 B2 提交 `c323262` 的 `permission.ts:28` 与 `remaining.ts:225`，值同为 `/__demo/components` |
| `MALL_HOME` / `AI_CHAT` / `ERP_HOME` / `CRM_BACKLOG` / `IOT_HOME` | 一致 | `Home/Index.vue` 快捷入口 `url:` |

---

## 2. 导航调用点清单（42 处 / 20 文件，HEAD `44fa0e4` 行号）

### 2.1 路由守卫与白名单 `src/permission.ts`（12）

| 行 | 常量 | 代码 |
| --- | --- | --- |
| 21 | `LOGIN` | `ROUTE_PATH.LOGIN,`（whiteList） |
| 22 | `SOCIAL_LOGIN` | `ROUTE_PATH.SOCIAL_LOGIN,` |
| 23 | `AUTH_REDIRECT` | `ROUTE_PATH.AUTH_REDIRECT,` |
| 24 | `BIND` | `ROUTE_PATH.BIND,` |
| 25 | `REGISTER` | `ROUTE_PATH.REGISTER,` |
| 26 | `OAUTH_LOGIN_GITEE` | `ROUTE_PATH.OAUTH_LOGIN_GITEE,` |
| 27 | `PMS_KB_DOCUMENT_SHARE` | `ROUTE_PATH.PMS_KB_DOCUMENT_SHARE,` |
| 29 | `DEMO_COMPONENTS` | `...(import.meta.env.DEV ? [ROUTE_PATH.DEMO_COMPONENTS] : [])` |
| 38 | `LOGIN` | `if (to.path === ROUTE_PATH.LOGIN) {` |
| 39 | `ROOT` | `next({ path: ROUTE_PATH.ROOT })` |
| 80 | `LOGIN` | ``next(`${ROUTE_PATH.LOGIN}?redirect=${encodeURIComponent(to.fullPath)}`)`` |
| 99 | `LOGIN` | ``next(`${ROUTE_PATH.LOGIN}?redirect=${encodeURIComponent(to.fullPath)}`)`` |

### 2.2 登录回跳链路（12）

| 文件 | 行 | 常量 | 代码 |
| --- | --- | --- | --- |
| `layout/components/UserInfo/src/UserInfo.vue` | 48 | `LOGIN` + `HOME` | ``replace(`${ROUTE_PATH.LOGIN}?redirect=${ROUTE_PATH.HOME}`)`` |
| `layout/components/UserInfo/src/UserInfo.vue` | 52 | `USER_PROFILE` | `push(ROUTE_PATH.USER_PROFILE)` |
| `layout/components/UserInfo/src/components/LockPage.vue` | 57 | `LOGIN` | `replace(ROUTE_PATH.LOGIN)` |
| `views/Login/SocialLogin.vue` | 260 | `ROOT` | `router.push({ path: redirect \|\| ROUTE_PATH.ROOT })` |
| `views/Login/SocialLogin.vue` | 306 | `ROOT` | `redirect = ROUTE_PATH.ROOT` |
| `views/Login/SocialLogin.vue` | 310 | `LOGIN` | ``window.location.href.replace(`${ROUTE_PATH.LOGIN}?redirect=`, '')`` |
| `views/Login/components/LoginForm.vue` | 186 | `ROOT` | `redirect.value = ROUTE_PATH.ROOT` |
| `views/Login/components/LoginForm.vue` | 190 | `LOGIN` | ``window.location.href.replace(`${ROUTE_PATH.LOGIN}?redirect=`, '')`` |
| `views/Login/components/MobileForm.vue` | 195 | `ROOT` | `redirect.value = ROUTE_PATH.ROOT` |
| `views/Login/components/RegisterForm.vue` | 203 | `ROOT` | `redirect.value = ROUTE_PATH.ROOT` |
| `views/Login/components/RegisterForm.vue` | 207 | `LOGIN` | ``window.location.href.replace(`${ROUTE_PATH.LOGIN}?redirect=`, '')`` |
| `views/Profile/components/UserSocial.vue` | 81 | `USER_PROFILE` | ``location.origin + `${ROUTE_PATH.USER_PROFILE}?` + …`` |

### 2.3 Home 快捷入口 `views/Home/Index.vue`（6）

| 行 | 常量 | 原字面量 |
| --- | --- | --- |
| 330 | `ROOT` | `'/'` |
| 336 | `MALL_HOME` | `'/mall/home'` |
| 342 | `AI_CHAT` | `'/ai/chat'` |
| 348 | `ERP_HOME` | `'/erp/home'` |
| 354 | `CRM_BACKLOG` | `'/crm/backlog'` |
| 360 | `IOT_HOME` | `'/iot/home'` |

### 2.4 错误页回首页（3）

| 文件 | 行 | 代码 |
| --- | --- | --- |
| `views/Error/403.vue` | 2 | `<Error type="403" @error-click="push(ROUTE_PATH.ROOT)" />` |
| `views/Error/404.vue` | 2 | `<Error @error-click="push(ROUTE_PATH.ROOT)" />` |
| `views/Error/500.vue` | 2 | `<Error type="500" @error-click="push(ROUTE_PATH.ROOT)" />` |

### 2.5 框架机制（3）

| 文件 | 行 | 代码 |
| --- | --- | --- |
| `hooks/web/useTagsView.ts` | 45 | `path: ROUTE_PATH.REDIRECT + path,` |
| `layout/components/Breadcrumb/src/Breadcrumb.vue` | 71 | ``if (route.path.startsWith(`${ROUTE_PATH.REDIRECT}/`)) {`` |
| `layout/components/Logo/src/Logo.vue` | 73 | `:to="ROUTE_PATH.ROOT"` |

### 2.6 业务页跳转（5）

| 文件 | 行 | 常量 | 代码 |
| --- | --- | --- | --- |
| `components/MailNotify/MailNotify.vue` | 94 | `MAIL_CENTER` | `await router.push(ROUTE_PATH.MAIL_CENTER)` |
| `components/MailNotify/MailNotify.vue` | 99 | `MAIL_CENTER` | `router.push(ROUTE_PATH.MAIL_CENTER)` |
| `views/bpm/form/editor/index.vue` | 142 | `BPM_MANAGER_FORM` | `push(ROUTE_PATH.BPM_MANAGER_FORM)` |
| `views/infra/codegen/EditTable.vue` | 80 | `INFRA_CODEGEN` | `push(ROUTE_PATH.INFRA_CODEGEN)` |
| `views/mes/pro/feedback/index.vue` | 295 | `MES_QC_IPQC` | `path: ROUTE_PATH.MES_QC_IPQC,` |

### 2.7 根路由 redirect `router/modules/remaining.ts`（1）

| 行 | 常量 | 代码 |
| --- | --- | --- |
| 57 | `HOME` | `redirect: ROUTE_PATH.HOME,` |

> 不在范围：按路由 `name` 的跳转（`name: 'XxxCreate'` 等）不进本模块，不受路径迁移影响。

---

## 3. 静态校验规则（`scripts/check-route-paths.mjs`）

退出码：`0` = 通过；`1` = 存在违规。注释行不扫描；`{ path: '/:…' }` 为路由参数定义，不视为跳转。

| 规则 | 含义 | 识别方式 |
| --- | --- | --- |
| **R1 精确值** | 字符串字面量等于某常量值 | 仅对具备唯一性的 20 个常量值全量匹配（`ROOT` 不参与） |
| **R2 前缀值** | 字面量以某常量值开头并紧跟 `?` 或 `/` | 如 `'/login?redirect='`、`'/redirect/…'`（`ROOT` 不参与） |
| **R3-a 导航上下文** | `.push('/…')` / `.replace('/…')` / `next('/…')` / `{ path: '/…' }` / `to="/…"` / `redirect: '/…'` | 正则：`/\.(push\|replace)\(\s*['"`]\//`、`/\bnext\(\s*['"`]\//`、`/\bpath:\s*['"`]\/(?!:)/`、`/\bto\s*=\s*['"]\//`、`/\bredirect:\s*['"`]\//` |
| **R3-b 前缀判断** | `startsWith('/x…')` | `/.startsWith\(\s*['"`]\/[^/'"\s]/`（参数须长于单个 `/`） |
| **R3-c ROOT 特例** | 行内出现导航记号（`router.push` / `next(` / `to=` / `redirect` / `location.href` 等）且同一行出现 `'/'` 单字符字面量 | 仅作分隔符 / 拼接基串的 `'/'` 行只计数（84 行）不判违规 |

扫描范围：`src/**/*.{vue,ts,tsx}`（排除 `.d.ts`、`node_modules`），常量模块自身 `router/pathConstants.ts` 跳过。

---

## 4. 白名单 5 条规则（`scripts/route-paths.whitelist.json`，逐条精确条目）

| # | type | path | 命中数 | 理由（原文） |
| --- | --- | --- | --- | --- |
| 1 | `dir` | `router/modules/` | 27 | 路由表定义本身（path / redirect 是路由来源，不是跳转调用点）；根 redirect 已改引用 `ROUTE_PATH.HOME` |
| 2 | `dir` | `api/` | 35 | 后端接口 URL 字符串（如 `/erp/sale-order/page`、`/system/auth/login`），非前端路由 |
| 3 | `path` | `config/axios/service.ts` | 1 | axios 请求拦截白名单：`/login`、`/refresh-token` 为接口地址片段，非前端路由 |
| 4 | `dir` | `components/AppLinkInput/` | 37 | 微信小程序页面路径数据（`/pages/…`，`data.ts` 共 36 条），属于外部小程序路由，非本站路由 |
| 5 | `path` | `views/Redirect/Redirect.vue` | 0 | 重定向中转视图本身：跳转目标来自路由参数（`_path`），`/` 仅用于绝对路径补全（拼接），非字面量跳转目标（保留说明性豁免） |

命中判定：`type=dir` 时 `rel.startsWith(path)`；`type=path` 时 `rel === path`。豁免总数 100（27 + 35 + 1 + 37 + 0）。

---

## 5. 反向验证（注入违规必须全部命中，exit=1）

方法：在 `src/` 下临时放置探针文件 `__route_probe_reverse__.ts`，运行 `pnpm check:route-paths`，随后删除探针并确认 `git status` 干净。

### 5.1 探针样本（9 条，覆盖 R1 / R2 / R3-a 五种记号 / R3-b / R3-c）

```ts
export const probe = {
  r1_exact: () => router.push('/index'),
  r2_prefix: () => { const s = '/redirect/abc'; return s },
  r3_push: () => router.push('/erp/sale-order/create'),
  r3_next: (next: Function) => next('/some/page'),
  r3_pathObj: () => ({ path: '/foo/bar' }),
  r3_toAttr: `<a to="/biz/x"></a>`,
  r3_redirect: () => ({ redirect: '/biz/y' }),
  r3_startsWith: (p: string) => p.startsWith('/biz'),
  r3c_root: () => router.push('/')
}
```

### 5.2 实测输出（原样）

```text
✗ 违规 11 处（常量模块之外出现字面量 path 跳转；R1=1 R2=1 R3=9）：
  __route_probe_reverse__.ts:3  [R1] '/index'（= ROUTE_PATH.HOME）
  __route_probe_reverse__.ts:3  [R3] .push/replace 字面量 path: r1_exact: () => router.push('/index'),
  __route_probe_reverse__.ts:4  [R2] '/redirect/abc' 以 ROUTE_PATH.REDIRECT 开头
  __route_probe_reverse__.ts:5  [R3] .push/replace 字面量 path: r3_push: () => router.push('/erp/sale-order/create'),
  __route_probe_reverse__.ts:6  [R3] next 字面量 path: r3_next: (next: Function) => next('/some/page'),
  __route_probe_reverse__.ts:7  [R3] { path: 字面量 }: r3_pathObj: () => ({ path: '/foo/bar' }),
  __route_probe_reverse__.ts:8  [R3] to="字面量": r3_toAttr: `<a to="/biz/x"></a>`,
  __route_probe_reverse__.ts:9  [R3] redirect: '字面量': r3_redirect: () => ({ redirect: '/biz/y' }),
  __route_probe_reverse__.ts:10  [R3] startsWith('/x…'): r3_startsWith: (p: string) => p.startsWith('/biz'),
  __route_probe_reverse__.ts:11  [R3] .push/replace 字面量 path: r3c_root: () => router.push('/')
  __route_probe_reverse__.ts:11  [R3] 导航上下文中的 ROOT 字面量 '/': r3c_root: () => router.push('/')
EXIT=1
```

### 5.3 结论

| 类别 | 样本 | 命中 |
| --- | --- | --- |
| R1 精确值 | `r1_exact` | ✓（同时触发 R3 .push，双重命中） |
| R2 前缀值 | `r2_prefix` | ✓ |
| R3-a `.push/.replace` 字面量 | `r3_push` | ✓ |
| R3-a `next` 字面量 | `r3_next` | ✓ |
| R3-a `{ path: 字面量 }` | `r3_pathObj` | ✓ |
| R3-a `to="字面量"` | `r3_toAttr` | ✓ |
| R3-a `redirect: '字面量'` | `r3_redirect` | ✓ |
| R3-b `startsWith('/x…')` | `r3_startsWith` | ✓ |
| R3-c 导航上下文中的 ROOT | `r3c_root` | ✓（同时触发 R3 .push，双重命中） |

9/9 样本命中，共 11 处；exit=1。探针已删除，工作区干净。

---

## 6. 已知边界

1. **`ROOT` 的判别力有限**：只在 R3-c 导航上下文中识别；若某处以非导航记号的形式出现 `push('/')` 变体（如 `router.resolve('/')`），需确认 `NAV_TOKEN` 覆盖（当前含 `router.(push|replace|resolve)`）。
2. **豁免为目录级**：`api/`、`router/modules/`、`components/AppLinkInput/` 下新增任何字面量 path 均不校验；若在这些目录下新增**前端跳转**，静态校验不会报警。
3. **按 `name` 的跳转不在范围**：`name: 'XxxCreate'` 等不受路径迁移影响，也不被校验。
4. **生产构建**：本轮实测 `pnpm build:prod` 在 Rolldown 生成阶段 panic（`compute_cross_chunk_links.rs:584`，element-plus `easings.mjs` 符号跨 chunk 归属断言），属工具链 bug，与路径常量无关；演示页「生产不注册」因此仅做静态核验（`...(import.meta.env.DEV ? [...] : [])`）。

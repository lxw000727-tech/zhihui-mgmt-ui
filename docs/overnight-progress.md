# 通宵任务 · 前端窗口进度（overnight-progress）

> 记录纪律：每阶段开始 / 完成 / commit / 验收结论随手记。总报告见 `docs/overnight-frontend-report.md`。
> 红线：不改后端接口与业务逻辑；不写租户 100 数据；菜单/授权类变更不做、先记进度等主审；vue-tsc / eslint 与 `docs/d-phase-baseline.md` 逐项同身份比对、不得新增。

## 0. 环境接管（2026-12-01 23:56 起）

| 项 | 核验方式 | 结果 |
|---|---|---|
| 仓库 / 分支 | `git remote -v`、`git rev-parse --abbrev-ref HEAD` | `E:\xm\tuopu-ui`，main，origin `lxw000727-tech/tuopu-ui` |
| HEAD 一致性 | `git fetch origin main` + `git rev-list --left-right --count HEAD...origin/main` | 本地 `87c07b2` = 远端 `87c07b2`，ahead/behind `0 0` |
| 工作区 | `git status --porcelain` | 干净 |
| dev 服务 | netstat :80 + `curl http://localhost/` | 首次核验**未监听**，经主审授权于 23:58 由本窗口在 `E:\xm\tuopu-ui` 执行 `pnpm dev` 拉起；PID 28404（node vite --mode env.local），`:80` LISTENING，首页 HTTP 200，标题「拓普管理系统」 |
| 后端 | netstat :48082 + `curl /admin-api/system/tenant/get-id-by-name` | 首次核验未监听（Redis 6379 亦未监听）；约 00:00 由后端窗口拉起，PID 39620，HTTP 200，Redis 6379 LISTENING |
| `.env.local` | `cat .env.local` | 符合终态：`VITE_APP_TENANT_ID=1`、`VITE_APP_CAPTCHA_ENABLE=false`、`VITE_BASE_URL=http://localhost:48082`、`VITE_PORT` 取 `.env` 的 80 |
| 启动脚本 | `package.json` scripts | 使用 `pnpm dev`（`vite --mode env.local`）；**未**使用 `start-frontend.bat` |

说明：本窗口未启停后端；后端首次探活失败按「后端重启期间短暂不可用」处理，重试后 200。

## 1. 阶段台账

| 阶段 | 状态 | commit | 备注 |
|---|---|---|---|
| A · F4 登录安全落地 | **抽验通过** | 87c07b2（既有，未改动） | 见 §2 |
| B · F1–F3 退款金额口径 | 待门禁 | — | 门禁：`GET /erp/sale-return/page` 是否含 capAmount/refundedPrice/remainingAmount |
| B2 · L131 MailNotify | 代码完成，待运行时验收 | — | 见 §3 |
| C · MRP 前端页 | 待门禁 | — | 门禁：后端 MRP 接口 |
| C2 · 原始订单前端页 | 待门禁 | — | 门禁：后端原始订单接口 |
| C3 · AI 页面冒烟 | 待开始 | — | 只读检查 |
| D1 · 开票前端 | 待门禁 | — | 门禁：后端开票接口 |
| D2 · L14 尾活 | 待开始 | — | 不依赖后端 |

## 2. 阶段 A 抽验（L124 / 87c07b2）

代码层（`git show --stat 87c07b2` + 搜索）：`src/router/safeHome.ts` 已落地，三处接入点齐全——
`src/permission.ts`（守卫 3 个调用点，含 `ensureDynamicRoutes` 先 await 路由初始化）、
`src/views/Login/components/LoginForm.vue:195`（登录成功跳转）、`src/views/Error/404.vue:16`（返回首页，`currentPath` 传入防自环）。
实现要点核对：候选顺序 redirect → target → `/index` → 首个可达菜单 → null；`isInternalPath` 排除 `//host`、反斜杠、完整 URL（防开放重定向）；
`isLandingCandidate` 以**当前用户路由表**为准（排除路由器里上一账号残留的动态路由）；`getSafeHomePath` 跳过与 `currentPath` 相同的候选。

运行时抽验（浏览器，租户 1，本地关验证码、无滑块）：

| 用例 | 操作 | 结果 |
|---|---|---|
| linjing 登录落地 | linjing / 123456 登录 | 落地 **`http://localhost/index`** ✅（此前为 `/workbench/home` → 404） |
| 业务账号手输无权 URL | linjing 会话直达 `http://localhost/workbench/home` | 被守卫重定向回 **`/index`** ✅，未出现 404、未自环 |
| 未知路径 | linjing 会话访问 `/overnight-not-exist-9f3a` | 守卫接管并送安全落地，页面为正常业务布局（侧栏含 首页/邮件中心/销售退货/财务），未停在 404 ✅ |

待补（同批后续阶段顺带完成，因需切换账号）：admin 落 `/workbench/home`、test 正常、zhangwei/gaoxiang 落地。
说明：抽验在含 B2 未提交改动的**工作区**上执行；B2 不涉及路由与落地逻辑，不影响本阶段结论。

## 3. 阶段 B2（L131 顶栏邮件 toast）· 代码实现

主审确认口径：①「无 mail 权限不渲染」按**菜单可见性**判定（路由表是否含 `/mail-center`）；②「请求失败静默」用**请求级静默开关**。

根因（已定位）：`MailNotify.vue` 挂载即调用 `GET /system/mail/unread-summary` 且每 60s 轮询；无权限时后端返回非 200，
由 `src/config/axios/service.ts` 响应拦截器统一 `ElNotification.error(msg)` 弹出「没有该操作权限」——组件自身 catch 拦不住。

改动清单（4 文件，纯前端）：

1. `src/config/axios/service.ts`
   - 新增 `isSilentErrorRequest(config)`（`config.silentError === true`）。
   - code 500 分支、非 0/200 分支、网络异常分支三处弹窗前加该判断，命中则只 `reject` 不提示。
   - 首版把参数声明为 `{ silentError?: boolean }`，触发 TS2559×2（新身份），已改为 `unknown` + 断言，复跑无该身份。
2. `src/api/system/mail/index.ts`：`getUnreadSummary` 传 `silentError: true`。
3. `src/components/MailNotify/MailNotify.vue`：去掉 `useMessage` 与 `message.error('邮件加载失败')`，catch 仅 `console.warn`（彻底静默）。
4. `src/layout/components/ToolHeader.vue`：新增 `hasMailMenu`（递归查找 `permissionStore.getRouters` 是否含 `ROUTE_PATH.MAIL_CENTER`），渲染改为 `{hasMailMenu.value ? <MailNotify/> : undefined}`。

门禁（改动后，未新增身份）：
- vue-tsc：30 条 / **23 组身份**，相对基线 31 条 / 24 组为**子集且减少**（缺的 1 组是 `LoginForm.vue|TS6133`，由既有 87c07b2 修复）。
- eslint：待补（本轮运行中）。


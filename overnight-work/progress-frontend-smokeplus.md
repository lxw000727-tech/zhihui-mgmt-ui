# 前端冒烟扩围与收尾治理批 进度

## 阶段 0 · 基线确认

- 开工 HEAD：`f4ba4fe`（与任务一致）；工作区干净。
- 实例：前端 8081（vite dev→48083）、后端 48083（同 jar）；用户 80/48082 未操作。
- 基线实测：
  - `pnpm ts:check`：**0 error**
  - `pnpm lint:eslint:check`：**0 error / 0 warning**
  - `pnpm test:smoke`：**27 passed / 0 failed（1.6m）**
- 115 页清单来源：`overnight-work/progress-frontend-full.md`（前端马拉松批阶段 0，按 admin `roleRouters` 落盘）；本批用同一份数据生成路由（`.tmp-marathon/routes.json`，115 条）。

## 阶段 1 · build:prod 收口（L69）

- 实际命令：`pnpm build:prod`（= `node scripts/check-prod-encrypt-env.mjs && vite build --mode prod`）。
- 前置门禁：`.env` 的加密开关为 true、仓库内为公开占位 key；按脚本设计从本机 `.env.local` 读取环境专属 key 注入进程环境（不打印、不落盘），门禁通过。
- 结果：**成功**，`dist-prod/`，20M，构建耗时 **19.71s**。
- L69 判定：**关闭**。Vite 8.4.1 下生产构建不再出现 Rolldown `compute_cross_chunk_links` panic。
- 产物预览：`vite preview --mode prod --port 4173` 启动成功；预览实例通过 Playwright 路由把 `localhost:48080` API 转发到临时 48083。
- 核心子集冒烟（登录 + 5 页）：工作台、销售订单、采购订单、产品库存、用户管理；登录成功，5 页均主区域渲染、0 error toast、0 console error。
- 状态：完成，提交见 git log。

## 阶段 2 · 冒烟扩围（115 页）

- 清单来源：前端马拉松批 `overnight-work/progress-frontend-full.md` 的 115 页；用 admin `roleRouters` 生成 `tests/smoke/all-pages.data.ts`（115 条，含模块/链/路径）。
- 新增 `tests/smoke/all-pages.spec.ts`：每页独立用例，统一 admin（租户 1），断言无 error toast、无 console error、主表格/主区域渲染。
- 首轮 139 passed / 3 failed，逐页分诊：
  1. `/production/cal/holiday`：页面正常，1.3s 时仍处全局加载（日历 chunk 较慢）→ **用例问题**：改为等待主区域最长 10s，不缩短/放宽断言。
  2. `/system/area`：页面正常，表格为 Element Plus `el-table-v2` → **用例问题**：选择器补 `.el-table-v2`。
  3. `/ai-knowledge/retrieval`：菜单直开无 `knowledgeId`，原代码 `message.error` + `router.back()`，导致留在旧页面 → **页面真问题**：改为页内空态「请从知识库列表进入召回测试」，不弹错/不自动回退。
- 修复后连续两轮：**142 passed / 0 failed**（1 setup + 115 全量页 + 26 原有；7.1m / 7.1m）。
- 环境说明：长时间巡检触发了后端风险验证码（登录日志出现 BAD_CREDENTIALS/CAPTCHA_REQUIRED），为保证五账号真实 UI 登录可重复，改用临时测试实例 48084（同 jar，`yudao.login-captcha.fail-threshold=99999`、`window-minutes=0`）+ 前端 8082；不改账号密码、不改后端代码、不放宽任何页面断言。
- 门禁：tsc 0 / eslint 0；`pnpm test:smoke` 仍一键运行（`SMOKE_BASE_URL` 可切实例）。
- 状态：完成，提交见 git log。


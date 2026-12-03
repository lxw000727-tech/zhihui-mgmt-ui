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

## 阶段 3 · 依赖安全治理

- 基线（开工重跑，官方源）：`pnpm audit --prod --registry https://registry.npmjs.org` = **96 条（1 critical / 41 high / 41 moderate / 13 low）**；门禁清零批登记为 126 条，差异来自上一批已升 vue-i18n/dayjs/axios/echarts 等。项目默认 npmmirror 无 audit endpoint，已切官方源。
- 分诊原则：优先处理可直接补丁/次版本修复、且不改变核心运行链的传递依赖；每个 override/升级单独 `pnpm install` → `pnpm build:local` → 全量 `test:smoke`（142 用例）通过后才保留。
- 已处理（逐个验证通过）：
  - `cross-spawn` → 7.1.0（critical，form-create > js-beautify > glob > foreground-child 链；构建期 CLI，浏览器不可达）
  - `glob` 10.5.0（high；js-beautify 链）
  - `undici` 6.29.1（high/moderate；markmap > cheerio 链）
  - `@xmldom/xmldom` 0.8.15（high；video.js/mpd-parser 链）
  - `dompurify` 3.4.17（moderate/low；vue-dompurify-html 链，XSS 防护运行时可达）
  - `brace-expansion` 2.1.7（high；minimatch/glob 链）
  - `nanoid` 3.3.18 / 5.1.16（high；postcss/wangeditor 链）
  - `linkify-it` 5.0.2（high；markdown-it 链）
  - `picomatch` 4.0.4（high；pinia-plugin-persistedstate/@nuxt/kit 链）
  - `defu` 6.1.5（high；同上）
  - `js-cookie` 3.0.7（high；js-beautify 链）
  - `postcss` 8.5.23（high；Vue compiler-sfc 链）
  - `source-map-js` 1.2.2（high；Vue compiler-core 链）
  - `yaml` 2.8.3（moderate；markmap-lib 链）
  - `qs` 6.16.1（direct，moderate×4）
  - `fast-xml-parser` 4.5.7（direct，moderate；运行时 import 已注释）
  - `markdown-it` 14.3.3（direct minor）
  - `vue` 3.5.46（patch；修复 @vue/server-renderer/source-map-js 链）
- 处理前后：

| 级别 | 处理前 | 处理后 |
| --- | --- | --- |
| critical | 1 | **0** |
| high | 41 | **1** |
| moderate | 41 | **5** |
| low | 13 | **2** |
| 合计 | **96** | **8** |

- 剩余 8 条（不硬来）：

| 包 | 级别 | 修复要求 | 未处理原因 | 运行时可达性/残余风险 |
| --- | --- | --- | --- | --- |
| wangeditor 4.7.15 | high | 无 patched 版本（`<0.0.0`） | 上游无修复；form-create/wangeditor 组件链 | 富文本编辑器组件可达；无补丁，需替换编辑器或等上游 |
| katex 0.16.33 | low | ≥0.18.2 | 0.16→0.18 跨小版本，markmap 渲染链有 breaking 风险 | AI 思维导图渲染可达；低危 |
| minimatch 9.0.9 | moderate×2 | ≥11.0.8 | 需跨大版本，js-beautify 构建链 | 构建/设计器格式化链，页面非直接输入 |
| glob 10.5.0 | moderate | ≥13.0.7 | 需跨大版本，js-beautify 构建链 | 同上 |
| i18next 23.16.8 | moderate | ≥26.3.4 | 需大版本，wangeditor-next 内部链 | 富文本编辑器国际化可达 |
| fast-xml-parser 4.5.7 | low+moderate | ≥5.12.1 | 需 5 major；4.x 已到 4.5.7 最高补丁 | 直接依赖但 `ProcessDesigner.vue` 的 import 已注释，当前代码不调用 |
- 备注：每个 override 均单独验证；其中任一次完整冒烟 142 passed，最终一次为 fast-xml-parser 后 142 passed（7.0m）。
- 提交：本阶段提交（package.json + pnpm-lock + 进度）。

## 阶段 4 · 收尾

- 门禁：`pnpm ts:check` 0 error；`pnpm lint:eslint:check` 0 error / 0 warning。
- 冒烟（115 页扩围后）：`pnpm test:smoke` **142 passed / 0 failed（6.6m）**；期间修复对账用例固定批次/固定条数的数据耦合（改为动态取首行批次，断言不弱化）。
- 构建：`pnpm build:prod` 依赖治理后复跑成功，`dist-prod/`，19.23s；`pnpm build:local` 亦成功。
- 总报告：`overnight-work/final-report-frontend-smokeplus.md`。
- 阶段 4 完成。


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

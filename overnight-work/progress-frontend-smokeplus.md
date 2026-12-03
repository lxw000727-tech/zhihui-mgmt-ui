# 前端冒烟扩围与收尾治理批 进度

## 阶段 0 · 基线确认

- 开工 HEAD：`f4ba4fe`（与任务一致）；工作区干净。
- 实例：前端 8081（vite dev→48083）、后端 48083（同 jar）；用户 80/48082 未操作。
- 基线实测：
  - `pnpm ts:check`：**0 error**
  - `pnpm lint:eslint:check`：**0 error / 0 warning**
  - `pnpm test:smoke`：**27 passed / 0 failed（1.6m）**
- 115 页清单来源：`overnight-work/progress-frontend-full.md`（前端马拉松批阶段 0，按 admin `roleRouters` 落盘）；本批用同一份数据生成路由（`.tmp-marathon/routes.json`，115 条）。

（阶段 1 进行中）

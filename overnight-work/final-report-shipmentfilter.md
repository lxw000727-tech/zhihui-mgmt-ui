# 发运列表创建时间筛选（L186 收尾）最终报告

- 项目：E:\xm\tuopu-ui（main）
- 开工 HEAD：`9c568e3`
- 代码 commit：`da12c6a feat(erp): 发运列表补创建时间筛选`
- 未改后端代码、账号密码、租户 100。

## 一、改动

| 文件 | 改动 |
|---|---|
| `src/api/erp/sale/shipment/index.ts` | `SaleShipmentPageReqVO` 增 `createTime?: string[]` |
| `src/views/erp/sale/shipment/index.vue` | 查询区在「发运状态」后补「创建时间」daterange；`queryParams.createTime` 初始 undefined |

口径与既有列表页一致：
- `el-date-picker type="daterange" value-format="YYYY-MM-DD HH:mm:ss"`，`default-time=[00:00:00, 23:59:59]`，`class="!w-240px"`。
- 参数名 `createTime`，axios 既有 `qs.stringify` 拼为 `createTime[0]/createTime[1]`，对齐 `ErpSaleShipmentPageReqVO.createTime`（`LocalDateTime[]`）。
- 重置走 `queryFormRef.resetFields()` 清空 `createTime`；分页使用同一 `queryParams`，切换页保留筛选条件。

## 二、环境说明

- 后端源码 HEAD 为 `a1c24ad5`（L196 日期数组绑定）。
- 用户手动运行的 48082 进程启动于 19:32，新 jar 构建于 21:42，故 48082 仍是旧包（实测 createTime 仍 400）。
- 未重启 48082；按提示词使用**同一新 jar + local profile 的临时实例 48083** 验证，验后已停止；48082 保持用户原进程。

## 三、联调结果（临时 48083，UI 请求经 XHR 重定向）

### 3.1 范围内（有单）

请求 URL（解码后展示）：

`GET http://localhost:48083/admin-api/erp/sale-shipment/page?pageNo=1&pageSize=10&createTime[0]=2026-12-02 00:00:00&createTime[1]=2026-12-02 23:59:59`

- HTTP 200 / code 0，**total = 1**，返回 `FY20261202000001`。
- 页面分页显示「共 1 条」，表格 1 行。

### 3.2 范围外（无单）

`GET http://localhost:48083/admin-api/erp/sale-shipment/page?pageNo=1&pageSize=10&createTime[0]=2020-01-01 00:00:00&createTime[1]=2020-01-02 23:59:59`

- HTTP 200 / code 0，**total = 0**，list 为空。
- 页面分页显示「共 0 条」，表格 0 行。

### 3.3 重置

将 `createTime` 设为区间后调用 `resetQuery()`：`queryParams.createTime` 变为 `undefined`（表单 resetFields 生效）。

## 四、证据

- `docs/assets/polish2/l186-shipment-createTime.png`：发运列表查询区「创建时间」控件。
- `docs/assets/polish2/l186-shipment-filtered.png`：范围内筛选后页面（共 1 条）。

## 五、门禁

| 项目 | 基线 | 本批 |
|---|---|---|
| vue-tsc | 21 条 / 16 组 | **21 条 / 16 组**（无新增） |
| eslint 全量 | 5 文件 / 6 error / 2 warning | **5 文件 / 6 error / 2 warning** |
| 改动文件 eslint | — | **0 error / 0 warning** |

## 六、提交与状态

- 代码 commit：`da12c6a`
- 本报告随后提交；推送后回报最终 HEAD。
- `git status` 干净、dev:80 冒烟 200。
- 说明：48082 仍是旧包；待用户重启到含 `a1c24ad5` 的 jar 后，页面即按上述验证结果工作。
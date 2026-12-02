# 前端按键修复批（进度）

- 项目：E:\xm\tuopu-ui（main）
- 基线 HEAD：`4951bf3`
- 门禁基线：vue-tsc 21 条 / 16 组；eslint 5 文件 / 6 error / 2 warning
- 硬约束：不改账号密码、不动后端代码、不动租户 100。

## 阶段 0 · 勘察

- 已确认基线工作区干净。
- 任务一现状：`src/views/mes/wm/returnvendor/index.vue` 门控 `mes:wm-return-vendor:update-status`。
- 任务二现状：`src/views/system/payroll/index.vue` 三处 `system:hr-payroll:review`，待区分发放键。
- 任务三：`src/views/erp/stock/warehouse/index.vue`、`src/views/erp/finance/account/index.vue` 的默认开关无门控。
- 后端权限串已读取 MRP（generate/query/update/convert）、RawOrder（create/update/query/convert/close/void/open）、Invoice（create/update/query）。
- 后续逐项补录对照表与验证结果。

## 阶段 1 · 修改完成

- 任务一：`mes:wm-return-vendor:update-status` → `mes:wm-return-vendor:finish`；全仓 update-status 类串 13 个均有后端注解，无其他自造串。
- 任务二：薪酬「确认发放」`review` → `pay`；复核通过/驳回保持 `review`。
- 任务三：仓库默认开关 `erp:warehouse:update`、结算账户默认开关 `erp:account:update`。
- 任务四：删除库存台账 `stock/stock` 与库存流水 `stock/record` 的死「新增」按钮及 `formRef/openForm`（两页无表单组件）。
- 任务五：原始订单列表/详情、MRP run/suggestion/转换弹窗、发票列表/开票进度/蓝红登记弹窗按后端注解补门控。
- 任务六：wm 5 个表单「提交」、qc 4 个表单「完成」按后端注解补门控（比任务描述多发现 2 个 wm 同型）。
- 任务七：通义 CHAT 移除 qwen3.8-flash；新增 OpenAI CHAT `deepseek-v4.1-flash`、`qwen3.8-flash`。

## 阶段 2 · 验收与门禁

- 模型预置 UI 实测：OpenAI CHAT = [deepseek-v4.1-flash, qwen3.8-flash]；通义 CHAT = [qwen4-max, qwen3.7-plus]。
- 任务一/二动态验收受角色数据限制：
  - DB 查询 `mes:wm-return-vendor:finish` 无任何角色持有（含 wangfang 的 wh_staff）；wangfang 权限列表只有 update/query/create，修复后按钮按设计不可见。
  - DB 查询 `system:hr-payroll:review/pay` 仅 super_admin 持有；linjing（fin_accountant）、zhouhui（fin_manager）均无复核/发放权限，无法构造 review-only 会话。
  - 未自行修改角色/菜单/账号。
- vue-tsc：21 条 / 16 组（无新增）。
- eslint：5 文件 / 6 error / 2 warning（无新增）。
- 待办：报告、提交、推送。
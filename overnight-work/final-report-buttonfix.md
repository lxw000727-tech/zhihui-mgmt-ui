# 前端按键修复批（最终报告）

- 项目：E:\xm\tuopu-ui（main）
- 开工 HEAD：`4951bf3`
- 代码 commit：`aa90643 fix(permission): 按键门控对齐与死按钮清理`
- 后端未改代码、未重启；租户 100 未触碰；未改任何账号密码。
- 当前后端权限数据存在两处与验收预期不一致（见任务一/二），均未自行改角色/菜单。

## 一、任务一（L173）：供应商退货「完成退货」

- 文件：`src/views/mes/wm/returnvendor/index.vue`
- 门控：`mes:wm-return-vendor:update-status` → **`mes:wm-return-vendor:finish`**（与后端 `finish` 接口注解一致）。
- update-status 类串全仓复查：前端现有 13 个 `*:update-status` 权限串，逐一在后端 Java 注解中命中；除本处外无同型自造串。
- 验收结果：**代码已修，但当前角色数据无法让 wangfang 看到按钮**。
  - wangfang 登录成功（wh_staff，仓储），权限列表仅含 `mes:wm-return-vendor:query/create/update`，**不含 finish**。
  - DB 查询 `mes:wm-return-vendor:finish`：无任何角色持有。
  - 实机打开 `/warehouse/return/return-vendor`：页面正常，操作区无「完成退货」（列表当前也无 APPROVED 数据）。
  - 证据：`docs/assets/buttonfix/wangfang-return-vendor.png`。
  - 遗留：需主审确认是否给 wh_staff/仓储角色补 `finish` 授权数据；未自行改授权。

## 二、任务二（L174）：薪酬「确认发放」

- 文件：`src/views/system/payroll/index.vue`
- 门控：仅「确认发放」由 `system:hr-payroll:review` → **`system:hr-payroll:pay`**；复核通过/驳回保持 review。
- 验收方式：DB 查询角色权限构成——
  - `system:hr-payroll:review` / `pay` 当前**仅 super_admin** 持有；
  - linjing = fin_accountant、zhouhui = fin_manager，均无 review/pay 权限，无法构造「只持 review」的非超管会话。
- 结论：前端门控已按后端注解修正；动态 review-only 验收受阻于角色数据，未自行造账号/改角色。

## 三、任务三（B1 前端）：默认仓库/结算账户开关

| 页面 | 控件 | 补的门控 |
|---|---|---|
| `src/views/erp/stock/warehouse/index.vue` | 是否默认 el-switch | `erp:warehouse:update` |
| `src/views/erp/finance/account/index.vue` | 是否默认 el-switch | `erp:account:update` |

后端注解由后端批落地前，持权角色之外的人点开关会吃 403，属预期；本轮未改后端。

## 四、任务四（B3）：删除死「新增」

- `src/views/erp/stock/stock/index.vue`（库存台账）
- `src/views/erp/stock/record/index.vue`（库存流水）
- 两页均无 Form 组件引用；已删除「新增」按钮及仅供其使用的 `formRef`/`openForm`。页面搜索/重置/导出/表格功能未动。

## 五、任务五（S1）：自建页面写按钮门控

| 页面 | 按钮 | 补的门控 |
|---|---|---|
| 原始订单列表 | 录入原始单 | `erp:raw-order:create` |
| 原始订单列表 | 修正 / 关闭 / 作废 | `erp:raw-order:update` / `close` / `void` |
| 原始订单详情 | 转换生成销售订单 | `erp:raw-order:convert` |
| 原始订单详情 | 修正 / 关闭 / 作废 / 重新打开 | `update` / `close` / `void` / `open` |
| MRP 运行 | 执行运算 | `erp:mrp:generate` |
| MRP 运行/建议 | 保存建议量 / 作废 | `erp:mrp:update` |
| MRP 运行/建议 | 转正式单 | `erp:mrp:convert` |
| MRP 转换弹窗 | 确认转单 | `erp:mrp:convert` |
| 发票列表 | 作废 | `erp:finance-invoice:update` |
| 开票进度面板 | 登记发票 | `erp:finance-invoice:create` |
| 开票进度面板 | 作废 | `erp:finance-invoice:update` |
| 蓝字/红字登记弹窗 | 确定 | `erp:finance-invoice:create` |

## 六、任务六（B5）：表单内动作键

任务描述约 7 处；实际核查 wm 有 5 个表单存在同型「提交」键，qc 4 个，共 **9 处**，全部按后端注解补齐：

| 模块 | 表单/按钮 | 补的门控 |
|---|---|---|
| wm | 到货通知 · 提交 | `mes:wm-arrival-notice:update` |
| wm | 采购入库 · 提交 | `mes:wm-item-receipt:update` |
| wm | 杂项入库 · 提交 | `mes:wm:misc-receipt:submit` |
| wm | 杂项出库 · 提交 | `mes:wm-misc-issue:update` |
| wm | 外协发料 · 提交 | `mes:wm-outsource-issue:update` |
| qc | IQC · 完成 | `mes:qc-iqc:finish` |
| qc | IPQC · 完成 | `mes:qc-ipqc:finish` |
| qc | RQC · 完成 | `mes:qc-rqc:finish` |
| qc | OQC · 完成 | `mes:qc-oqc:finish` |

未发现前端串有、后端无注解的其它情况；未改后端。

## 七、任务七（AI-12）：模型预置对齐

文件：`src/views/ai/model/model/modelPresets.ts`

- 通义 CHAT：移除 `qwen3.8-flash`，保留 `qwen4-max`、`qwen3.7-plus（推荐）`。
- 新增 OpenAI CHAT：`deepseek-v4.1-flash`、`qwen3.8-flash`。
- 其他分组不动；注释补充 AI-12 口径。
- 实机核对：OpenAI CHAT 选项 = `deepseek-v4.1-flash` / `qwen3.8-flash`；通义 CHAT = `qwen4-max` / `qwen3.7-plus`。

## 八、门禁

| 项目 | 基线 | 本批 |
|---|---|---|
| vue-tsc | 21 条 / 16 组 | **21 条 / 16 组**（无新增） |
| eslint | 5 文件 / 6 error / 2 warning | **5 文件 / 6 error / 2 warning** |
| 自建文件新增错误 | 0 | **0** |

## 九、提交与状态

- 代码/截图 commit：`aa90643`
- 本报告随后提交；推送后回报最终 HEAD。
- 改动文件：25 个源码文件 + `docs/assets/buttonfix/wangfang-return-vendor.png` + `overnight-work/progress-frontend.md`。
- 未改账号密码、未删业务数据、未动租户 100、未改后端代码。

## 十、遗留/待主审

1. **任务一动态验收不通过（角色数据缺口）**：前端已改为后端要求的 `finish`，但无任何角色持 `mes:wm-return-vendor:finish`，wangfang 页面仍看不到「完成退货」。需补授权数据后复验。
2. **任务二动态验收受阻（角色数据缺口）**：仅 super_admin 持 review/pay，linjing/zhouhui 均无相关权限，无法构造 review-only 会话；前端门控已按后端注解修正。
3. **任务三**：后端 `erp:warehouse:update` / `erp:account:update` 注解落地前，非持权角色点击 403 属预期。
4. 任务五/六为静态按键→注解对照，未逐一用受限角色实点；如需可安排角色权限矩阵后补 UI 验收。
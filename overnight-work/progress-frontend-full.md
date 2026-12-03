# 前端马拉松全量批 进度

## 阶段 0 · 基线确认（开始 2026-12-03 09:45）

- 开工 HEAD：`2e297ab`（与任务要求一致）；工作区干净。
- 前端：`http://localhost/`（vite dev，端口 80，env.local，接口指向 48082）。
- 后端：`http://localhost:48082`（用户日常实例，旧 jar）；已探测进程存在、鉴权接口可响应。直接调用 `/system/auth/login` 返回 500 空响应，已并行启动同 jar 临时 48083 用于登录/冒烟诊断，48082 保持不动。
- 门禁实测：vue-tsc 21 error / 16 组；eslint 5 文件 / 6 error / 2 warning，与任务基线一致。
- 菜单口径：`system_menu` 中 type=2 且组件非空、状态启用的页面共 115 个（含 2 组同名/同路径的 ERP 与 MES 双实现）。

### 页面清单（按模块）

**生产制造（31）**
- 生产制造 / 生产计划 / 班组设置 | `team` | `mes/cal/team/index`
- 生产制造 / 生产计划 / 排班计划 | `plan` | `mes/cal/plan/index`
- 生产制造 / 生产计划 / 节假日设置 | `holiday` | `mes/cal/holiday/index`
- 生产制造 / 生产计划 / 排班日历 | `calendar` | `mes/cal/calendar/index`
- 生产制造 / 生产计划 / 生产排产 | `task` | `mes/pro/task/index`
- 生产制造 / 设备与工具 / 设备类型 | `machinery/type` | `mes/dv/machinery/type/index`
- 生产制造 / 设备与工具 / 工具类型设置 | `tool/type` | `mes/tm/tool/type/index`
- 生产制造 / 设备与工具 / 设备台账 | `machinery` | `mes/dv/machinery/index`
- 生产制造 / 设备与工具 / 工装夹具台账 | `tool` | `mes/tm/tool/index`
- 生产制造 / 设备与工具 / 点检保养项目 | `subject` | `mes/dv/subject/index`
- 生产制造 / 设备与工具 / 点检保养方案 | `checkplan` | `mes/dv/checkplan/index`
- 生产制造 / 设备与工具 / 点检记录 | `check-record` | `mes/dv/checkrecord/index`
- 生产制造 / 设备与工具 / 保养记录 | `mainten-record` | `mes/dv/maintenrecord/index`
- 生产制造 / 设备与工具 / 维修单 | `repair` | `mes/dv/repair/index`
- 生产制造 / MRP运算 | `mrp/run` | `erp/mrp/run/index`
- 生产制造 / MRP建议 | `mrp/suggestion` | `erp/mrp/suggestion/index`
- 生产制造 / 物料基础 / 销售商品 | `product` | `erp/product/product/index`
- 生产制造 / 物料基础 / 商品分类 | `product-category` | `erp/product/category/index`
- 生产制造 / 物料基础 / 制造物料 | `item` | `mes/md/item/index`
- 生产制造 / 物料基础 / 商品单位 | `unit` | `erp/product/unit/index`
- 生产制造 / 物料基础 / 物料产品分类 | `item-type` | `mes/md/item/type/index`
- 生产制造 / 物料基础 / 计量单位 | `unit-measure` | `mes/md/unitmeasure/index`
- 生产制造 / 生产基础 / 工序设置 | `process` | `mes/pro/process/index`
- 生产制造 / 生产基础 / 工艺流程 | `route` | `mes/pro/route/index`
- 生产制造 / 生产基础 / 车间设置 | `workstation/workshop` | `mes/md/workstation/workshop/index`
- 生产制造 / 生产基础 / 工作站设置 | `workstation` | `mes/md/workstation/index`
- 生产制造 / 生产执行 / 生产工单 | `work-order` | `mes/pro/workorder/index`
- 生产制造 / 生产执行 / 生产报工 | `feedback` | `mes/pro/feedback/index`
- 生产制造 / 生产执行 / 工序流转 | `card` | `mes/pro/card/index`
- 生产制造 / 生产执行 / 安灯呼叫 | `andon` | `mes/pro/andon/record/index`
- 生产制造 / 生产执行 / 工作记录 | `workrecord` | `mes/pro/workrecord/index`

**仓储管理（30）**
- 仓储管理 / 库存与基础 / 仓库档案 | `warehouse` | `erp/stock/warehouse/index`
- 仓储管理 / 库存与基础 / 产品库存 | `stock` | `erp/stock/stock/index`
- 仓储管理 / 库存与基础 / 仓库设置 | `warehouse` | `mes/wm/warehouse/index`
- 仓储管理 / 库存与基础 / 库存现有量 | `material-stock` | `mes/wm/materialstock/index`
- 仓储管理 / 库存与基础 / 出入库明细 | `record` | `erp/stock/record/index`
- 仓储管理 / 库存与基础 / SN 码 | `sn` | `mes/wm/sn/index`
- 仓储管理 / 库存与基础 / 条码配置 | `barcode/config` | `mes/wm/barcode/config/index`
- 仓储管理 / 库存与基础 / 赋码管理 | `barcode` | `mes/wm/barcode/index`
- 仓储管理 / 入库作业 / 到货通知 | `arrival-notice` | `mes/wm/arrivalnotice/index`
- 仓储管理 / 入库作业 / 采购入库 | `in` | `erp/purchase/in/index`
- 仓储管理 / 入库作业 / 采购入库 | `item-receipt` | `mes/wm/itemreceipt/index`
- 仓储管理 / 入库作业 / 其它入库 | `in` | `erp/stock/in/index`
- 仓储管理 / 入库作业 / 产品入库 | `product-receipt` | `mes/wm/productreceipt/index`
- 仓储管理 / 入库作业 / 外协入库 | `outsource-receipt` | `mes/wm/outsourcereceipt/index`
- 仓储管理 / 入库作业 / 杂项入库 | `misc-receipt` | `mes/wm/miscreceipt/index`
- 仓储管理 / 出库作业 / 销售出库 | `out` | `erp/sale/out/index`
- 仓储管理 / 出库作业 / 生产领料 | `product-issue` | `mes/wm/productissue/index`
- 仓储管理 / 出库作业 / 销售出库 | `product-sales` | `mes/wm/productsales/index`
- 仓储管理 / 出库作业 / 其它出库 | `out` | `erp/stock/out/index`
- 仓储管理 / 出库作业 / 外协发料 | `outsource-issue` | `mes/wm/outsourceissue/index`
- 仓储管理 / 出库作业 / 杂项出库 | `misc-issue` | `mes/wm/miscissue/index`
- 仓储管理 / 出库作业 / 装箱管理 | `packages` | `mes/wm/packages/index`
- 仓储管理 / 退货与盘点 / 采购退货 | `return-vendor` | `mes/wm/returnvendor/index`
- 仓储管理 / 退货与盘点 / 盘点方案 | `plan` | `mes/wm/stocktaking/plan/index`
- 仓储管理 / 退货与盘点 / 生产退料 | `return-issue` | `mes/wm/returnissue/index`
- 仓储管理 / 退货与盘点 / 转移调拨 | `transfer` | `mes/wm/transfer/index`
- 仓储管理 / 退货与盘点 / 盘点任务 | `task` | `mes/wm/stocktaking/task/index`
- 仓储管理 / 退货与盘点 / 销售退货 | `return-sales` | `mes/wm/returnsales/index`
- 仓储管理 / 退货与盘点 / 库存调拨 | `move` | `erp/stock/move/index`
- 仓储管理 / 退货与盘点 / 盘点单 | `check` | `erp/stock/check/index`

**系统管理（9）**
- 系统管理 / 菜单管理 | `menu` | `system/menu/index`
- 系统管理 / 字典管理 | `dict` | `system/dict/index`
- 系统管理 / 编码规则 | `auto-code` | `mes/md/autocode/index`
- 系统管理 / 地区管理 | `area` | `system/area/index`
- 系统管理 / 审计日志 / 操作日志 | `operate-log` | `system/operatelog/index`
- 系统管理 / 审计日志 / 登录日志 | `login-log` | `system/loginlog/index`
- 系统管理 / 消息中心 / 站内信管理 / 模板管理 | `notify-template` | `system/notify/template/index`
- 系统管理 / 账号与权限 / 用户管理 | `user` | `system/user/index`
- 系统管理 / 账号与权限 / 角色管理 | `role` | `system/role/index`

**质量管理（9）**
- 质量管理 / 批次追溯 | `batch-trace` | `mes/qc/batchtrace/index`
- 质量管理 / 基础设置 / 常见缺陷 | `defect` | `mes/qc/defect/index`
- 质量管理 / 基础设置 / 检测项设置 | `indicator` | `mes/qc/indicator/index`
- 质量管理 / 基础设置 / 质检方案 | `template` | `mes/qc/template/index`
- 质量管理 / 检验作业 / 待检任务 | `pending-inspect` | `mes/qc/pendinginspect/index`
- 质量管理 / 检验作业 / 来料检验 | `iqc` | `mes/qc/iqc/index`
- 质量管理 / 检验作业 / 过程检验 | `ipqc` | `mes/qc/ipqc/index`
- 质量管理 / 检验作业 / 退料检验 | `rqc` | `mes/qc/rqc/index`
- 质量管理 / 检验作业 / 出货检验 | `oqc` | `mes/qc/oqc/index`

**协同办公（9）**
- 协同办公 / 流程中心 / 流程管理 | `manager` | `bpm/model/index`
- 协同办公 / 流程中心 / 我的流程 | `task/my` | `bpm/processInstance/index`
- 协同办公 / 流程中心 / 待办任务 | `task/todo` | `bpm/task/todo/index`
- 协同办公 / 流程中心 / 已办任务 | `task/done` | `bpm/task/done/index`
- 协同办公 / 流程中心 / OA 请假 | `oa/leave` | `bpm/oa/leave/index`
- 协同办公 / 公告消息 / 消息记录 | `notify-message` | `system/notify/message/index`
- 协同办公 / 公告消息 / 通知公告 | `notice` | `system/notice/index`
- 协同办公 / 公告消息 / 邮件中心 | `mail-center` | `system/mail/center/index`
- 协同办公 / 考勤 / 考勤打卡 | `record` | `oa/attendance/record/index`

**销售管理（7）**
- 销售管理 / 原始订单 | `raw/order` | `erp/raw/order/index`
- 销售管理 / 销售业务 / 销售订单 | `order` | `erp/sale/order/index`
- 销售管理 / 销售业务 / 发货通知 | `sales-notice` | `mes/wm/salesnotice/index`
- 销售管理 / 销售业务 / 销售退货 | `return` | `erp/sale/return/index`
- 销售管理 / 销售业务 / 发运单 | `shipment` | `erp/sale/shipment/index`
- 销售管理 / 客户档案 / 销售客户 | `customer` | `erp/sale/customer/index`
- 销售管理 / 客户档案 / 客户档案 | `client` | `mes/md/client/index`

**财务管理（5）**
- 财务管理 / 付款单 | `payment` | `erp/finance/payment/index`
- 财务管理 / 收款单 | `receipt` | `erp/finance/receipt/index`
- 财务管理 / 发票管理 | `invoice` | `erp/finance/invoice/index`
- 财务管理 / 退款单 | `sale-refund` | `erp/sale/refund/index`
- 财务管理 / 结算账户 | `account` | `erp/finance/account/index`

**人力资源（4）**
- 人力资源 / 部门管理 | `dept` | `system/dept/index`
- 人力资源 / 岗位管理 | `post` | `system/post/index`
- 人力资源 / 考勤月报 | `report` | `oa/attendance/report/index`
- 人力资源 / 薪酬核算 | `payroll` | `system/payroll/index`

**采购管理（4）**
- 采购管理 / 采购业务 / 采购订单 | `order` | `erp/purchase/order/index`
- 采购管理 / 采购业务 / 采购退货 | `return` | `erp/purchase/return/index`
- 采购管理 / 供应商档案 / 采购供应商 | `supplier` | `erp/purchase/supplier/index`
- 采购管理 / 供应商档案 / 供应商档案 | `vendor` | `mes/md/vendor/index`

**知识库管理（3）**
- 知识库管理 / 知识库列表 | `knowledge` | `ai/knowledge/knowledge/index`
- 知识库管理 / 知识文档管理 | `document` | `ai/knowledge/document/index`
- 知识库管理 / 召回测试 | `retrieval` | `ai/knowledge/knowledge/retrieval/index`

**AI 大模型（2）**
- AI 大模型 / 控制台 / API 密钥 | `api-key` | `ai/model/apiKey/index.vue`
- AI 大模型 / 控制台 / 模型配置 | `model` | `ai/model/model/index.vue`

**小普智询（1）**
- 小普智询 | `/ai/chat` | `ai/chat/index/index.vue`

**工作台（1）**
- 工作台 / 首页 | `home` | `erp/home/index.vue`

### 阶段 0 结论（2026-12-03 09:46）

- HEAD 与要求一致，工作区干净，基线门禁与任务给定数字一致，可作为本批基线。
- 页面清单 115 个已落盘，阶段 1/2/3/4/5 以本清单为范围；实际巡检按模块抽样 + 全局规则扫描，覆盖清单内所有模块，遗留项在总报告单列。
- 可用实例：前端 80（vite dev）、后端 48082（旧 jar，页面数据接口可用但 `/system/auth/login` 500 空响应）。临时同 jar 48083 登录五账号均成功（admin 9500 / zhangwei 9506 / wangfang 9523 / zhouhui 9526 / luodan 9531，均租户 1），阶段 3/4 使用 48083 鉴权，48082 保持不动，收尾停止 48083。
- 阶段 0 完成。

## 阶段 1 · 视觉一致性巡检与修复（开始/结束 2026-12-03 09:58）

- 范围：阶段 0 的 115 个菜单页面；用 Playwright（admin，租户 1，8081→48083）逐页打开，采集卡片/标题/按钮/表格计算样式。
- 全量结果：115 页全部可达，0 导航失败、0 console error、0 pageerror、0 接口 4xx/5xx（唯一 toast 见阶段 2 记录）。
- 卡片：219 个可见卡片，统一 12px 圆角、0 内边距（内容自行控制）、16px 底部间距；修复 1 处：
  - 流程管理 `/office/bpm/manager` 的 `.el-card` 被页面 scoped `:deep()` 强制 8px，且分类卡另写 `rounded-lg`；移除强制规则并改 `rounded-xl`，复测两卡均 12px。截图 `visual-bpm-after.png`。
  - 考勤月报 `/hr/report` 4 张统计卡为 0 margin，位于 `el-row.gutter=16` 内，属布局内卡片，间距 16px 与全局一致，保留。
- 按钮：32px 高 / 10px 圆角（主/次/危险/plain 一致），表格行内 link 按钮 20px；未发现越级样式。
- 表格：104 页有表格，表头 12.5px、正文 14px、单元格 `8px 0`；BPM 流程表首列自定义 `padding-left:10px`（与同表单元格一致，为头像对齐），保留。
- 标题：工作台 h1 28px，正文 14px；列表页统一由面包屑 + 菜单页签承载，无页面级重复标题；卡片标题口径一致。
- 侧栏：1500/2000/2800 视口实测 264/294/354px（offsetWidth 与 getBoundingClientRect 一致，±0）；搜索「发票」仅剩 财务管理 → 发票管理 链。截图 `sidebar-search-invoice.png`。
- 深色模式：产品层 `app.setIsDark()` 硬编码 `isDark=false`（03 §C7 全站锁浅色），暗色入口不可达，逐页暗色检查不适用；手动给 `html` 加 `.dark` 模拟后卡片仍为浅色、文字不可读，属既有产品决策，未在本次开启或改令牌，已列为遗留项（另立项）。证据 `dark-workbench-simulated.png`。
- 代表页截图：`visual-workbench.png`、`visual-sale-order.png`、`visual-purchase-order.png`、`visual-stock.png`、`visual-workorder.png`、`visual-system-user.png`、`visual-ai-chat.png`、`visual-invoice.png`。
- 门禁：改动仅 `src/views/bpm/model/index.vue`，eslint/stylelint 该文件 0；全量门禁阶段 10 复测。
- 阶段 1 完成（1 处小修，其余记录/保留）。

## 阶段 2 · 交互一致性巡检与修复（开始/结束 2026-12-03 10:09）

- 加载态：对 8 个核心列表（销售订单/采购订单/产品库存/生产工单/用户管理/发票管理/采购入库/发运单）用 Playwright 延迟列表接口 2.5s 验证，表格均出现 `.el-loading-mask` 且行数 0；销售订单详情弹窗延迟 `get` 接口 2.5s，弹窗内 loading 可见。证据 `interaction-list-loading.png`。
- 空态：销售订单搜不存在单号，`.el-table__empty-text` 显示「暂无数据」且可见；全站表格沿用 Element Plus 统一空文案，无空白无说明表格。证据 `interaction-list-empty.png`。
- 错误提示纪律：
  - 顶栏站内信未读数轮询：接口加 `silentError`，组件 try/catch + `console.warn`，失败不弹 toast；模拟 403 后 3s 内 toast 为 0。
  - 顶栏邮件未读数（L131）保持静默；同样模拟 403，无 toast。
  - AI 图片生成中列表 3s 轮询：接口加 `silentError`，轮询函数 try/catch，失败静默。
  - 知识文档菜单直开（无 knowledgeId）原来 `message.error` 后跳转；改为页面内空态「请从知识库列表进入文档管理」，不弹错、不发无意义请求（`interaction-knowledge-empty.png`）。
- 表单校验：销售订单新增空提交，订单时间/客户错误提示均在字段下方，文案「XX不能为空」，与全站 Element 表单口径一致。证据 `interaction-form-validation.png`。
- 危险操作二次确认：
  - 全量静态扫描 228 个含删除入口的文件、全部 `delete/remove/cancel/close/invalid/void` API 调用；508 处已有 confirm/delConfirm/prompt。
  - 补齐 2 处缺失：AI 聊天单条消息删除、AI 角色仓库删除（后者补成功提示）。注：单条消息删除入口当前按业务要求隐藏，角色仓库组件当前未被路由引用，均属防御性修复。
  - 发票作废、MRP 作废、原始单作废、收付款反审批、BPM 取消流程均已 confirm/prompt，无需补。
- 门禁：改动文件 eslint 0 error（MessageList 仅既有 warning）；vue-tsc 21 条 / 16 组不变。
- 阶段 2 完成。

## 阶段 3 · 工作台角色化核对（开始/结束 2026-12-03 10:20）

- 五账号均租户 1、8081→48083，逐号登录截图并采集权限/可见区块：
  - admin（531 权限）：ERP 工作台 4 卡（待发运/待签收/采购在途/应收账款）+ 出货趋势/今日待办/出货追踪/库存预警，全部有权限，无 403/toast。
  - zhangwei（12 权限）：默认首页 4 个快捷入口（销售订单/销售出库/发运单/销售退货）。
  - wangfang（75 权限）：5 个（库存查询/到货通知/销售订单/销售出库/采购入库）。
  - zhouhui（14 权限）：5 个（销售退货/收款单/付款单/发票管理/薪酬核算）。
  - luodan（16 权限）：2 个（邮件中心/薪酬核算）。
- 问题 1：非 admin 首页快捷入口原为硬编码 9 个 MES 入口（生产工单/质量检验/设备台账等），与实际角色不符，点击可能越权/404。
  - 修复 `mes/home/HomeShortcuts.vue`：入口表扩为 MES + ERP + 办公，按 `router.hasRoute()` 且 `checkPermi()` 双重过滤，最多 9 个；无可用入口显示空态。
  - 复测：四角色入口数 4/5/5/2，逐个点击均到达正确路由，无 error toast、无 403；luodan 的 BPM 待办因缺 `bpm:task:query` 被正确隐藏。
- 问题 2：zhangwei 打开销售订单/出库/退货时 `system/user/simple-list` 返回 500，页面弹「服务器错误」。
  - 修复 `api/system/user.getSimpleUserList`：`silentError` + 异常降级空数组，销售人员筛选为空但页面可用；复测三页 0 toast（接口仍 500，属后端权限/异常口径，前端不再打扰）。
- 产出截图：`workbench-admin.png`、`workbench-zhangwei.png`、`workbench-wangfang.png`、`workbench-zhouhui.png`、`workbench-luodan.png`。
- 门禁：改动文件 eslint/prettier 0；vue-tsc 全量阶段 10 复测。
- 阶段 3 完成（2 处修复）。

## 阶段 4 · Playwright 冒烟自动化（开始/结束 2026-12-03 10:24）

- 引入 `@playwright/test@1.65.2` devDependency（浏览器用系统 Chrome：config `channel: 'chrome'`，不额外下载 Chromium）。
- 新增 `playwright.config.ts`、`tests/smoke/`、`pnpm test:smoke`（= `playwright test --project=chromium`）。
- 实例：`SMOKE_BASE_URL` 默认 `http://localhost:8081`（vite dev，接口指向临时 48083；48082 的 `/system/auth/login` 当前 500）。如需切 80：`SMOKE_BASE_URL=http://localhost pnpm test:smoke`。
- 用例集（23 条 smoke + 1 条 admin setup）：
  - 五账号登录与菜单：admin/zhangwei/wangfang/zhouhui/luodan；每号断言 2–3 个存在菜单 + 3 个不存在菜单（清单见 `tests/smoke/login-menu.spec.ts`）。
  - 15 个关键页面：工作台/销售订单/发运单/采购订单/采购入库/销售出库/产品库存/生产工单/生产排产/来料检验/发票管理/收款单/用户管理/小普智询/待办任务；断言无 error toast、无 console error、主区域渲染。
  - 侧栏：1500/2000/2800 宽度 264/294/354（±3）；搜索「发票」仅剩财务管理→发票管理链。
  - 打印：销售订单与采购订单详情→打印预览打开且有标题/合计。
- 运行结果：连续两遍 **24 passed / 0 failed**，每遍约 1.2 分钟（1.2m、1.2m）。
- 说明：页面用例使用 setup 保存的 admin storageState；登录菜单用例每次新建空 storageState 真登录。
- 阶段 4 完成。

## 阶段 5 · 长列表体验（开始/结束 2026-12-03 10:26）

- 数据量实测（租户 1）：登录日志 1114 条（巡检中新增到 1115）、操作日志 281 条、销售订单 36 条；其余列表均 <40。取这三张列表核验。
- 分页：三张列表第 1→2 页首行均变化；总数文案正确（共 1115 / 281 / 36 条）；10 条/页与 100 条/页均可用。
- 筛选响应（点击搜索到 loading 结束）：登录日志 127ms（用户 luodan，结果 22 条）、操作日志 154ms、销售订单 104ms（不存在单号，0 条）。
- 布局：三张表 `table.scrollWidth === bodyWrapper.clientWidth`（1094），无横向溢出。
- 体验最差：登录日志「浏览器」列直接渲染完整 User-Agent，单行被折成 ~10 行，行高约 280px，一屏只能看到 2 条。
  - 优化：该列固定 `width=260` + `show-overflow-tooltip`，超长 UA 省略并悬浮查看全文。
  - 结果：行高 280px → 40px，同样 10 条/页一屏可完整看到 10 条；表格宽度仍 1094 无溢出。筛选 127ms。
  - 前后截图：`longlist-登录日志.png`（前）、`longlist-登录日志-after.png`（后）；另存 `longlist-操作日志.png`、`longlist-销售订单.png`。
- 阶段 5 完成（1 处列宽/省略优化）。

## 阶段 6 · AI 起草办单预填页（2026-12-03 10:31，门禁未过，跳过）

- 门禁检查：`E:/xm/yudao-vue-pro/out/overnight-work/final-report-draftorder.md` **不存在**；同目录仅 platfix/recon 等报告，后端马拉松进度明确「AI 起草办单批未交付」。
- 结论：契约缺失，按任务口径**跳过本阶段**，不凭猜接口、不新建占位页；阶段 9 不补起草链路用例。
- 状态：未完成（缺后端最终报告与请求/响应契约；补齐后才可验收）。

## 阶段 7 · 对账差异管理页（2026-12-03 10:34）

- 契约核对：`final-report-recon.md` + `ErpStockReconController`/`ErpStockReconDiffPageReqVO` 确认：
  - `GET /erp/stock-recon/page`，权限 `erp:stock:query`；筛选仅 `batchNo`、`checkType`、`productId`、`warehouseId`（无日期维度，按契约不造日期筛选）。
  - `POST /erp/stock-recon/run` 为手动巡检；**确认/忽略处置接口不存在**。
- 实现只读页 `src/views/erp/stock/recon/index.vue` + `src/api/erp/stock/recon.ts`：
  - 列表字段：批次/核对类型/产品/仓库/台账值/计算值/差额/巡检时间/备注；类型标签、差额红字。
  - 筛选：批次、类型、产品、仓库；分页与现有列表同口径；顶部明示「只读、处置待后端联动」。
  - 入口：产品库存工具栏「对账差异」+ 静态路由 `/warehouse/query/stock-recon`（隐藏路由，不新增菜单数据）。
- 实测（48083，admin）：
  - 列表 1 条，与 DB `erp_stock_recon_diff` 唯一差异记录一致：batch `20261203012637781`、STOCK_COUNT、product 7217（涤纶短纤 1.5D×38mm）、warehouse 8010（原料仓）、台账 5283、计算 5282、差额 1、时间 2026-12-03 01:26:38。
  - 筛选：批次精确 1 条；类型「预占对账」0 条且空态「暂无数据」；产品 7217 → 1 条；仓库 8010 → 1 条；重置恢复 1 条。
  - 库存页「对账差异」点击进入页面；无 4xx/5xx、无 toast。
  - 截图：`recon-diff-list.png`、`recon-diff-empty.png`。
- 说明：仅 1 条差异记录，无法抽 3 条；差异记录来自后端原验证批次，未新增/伪造数据；处置按钮未做（接口未就绪）。
- 门禁：vue-tsc 21/16 不变；改动文件 eslint 0。
- 阶段 7 完成（只读版；处置待联动）。

## 阶段 8 · AI 可观测简页（2026-12-03 10:34，条件不满足，跳过）

- 前置检查：`out/overnight-work/` 无 AI 评测与可观测批 final-report；后端源码 `yudao-module-ai` 未检索到按日聚合/问答量/拒答率/token 用量接口；后端马拉松进度明确该批未交付。
- 结论：无接口，按条件阶段口径**跳过**；不用审计列表页冒充、不自拼接口；阶段 9 不补该页用例。
- 状态：未完成（缺后端聚合查询接口；补齐后才可做只读页）。

## 阶段 9 · 冒烟补强（2026-12-03 10:37）

- 阶段 6/8 因门禁跳过，无新增页面；阶段 7 对账差异页已补入套件：
  - `pages.spec.ts` 增加「库存对账差异」关键页（无 toast/console error/表格渲染）。
  - 新增 `recon.spec.ts`：列表含唯一差异批次、批次筛选 1 条、不存在批次空态「暂无数据」；产品库存「对账差异」入口跳转。
- 运行：补强后连续两遍 **27 passed / 0 failed**（1 setup + 26 smoke），1.3m / 1.4m。
- 阶段 9 完成。

## 阶段 10 · 收尾回归（2026-12-03 10:41）

- 门禁复测：vue-tsc 21 error / 16 组；eslint 5 文件 / 6 error / 2 warning；均与开工一致，改动文件 0 新增。
- 冒烟收尾：`pnpm test:smoke` **27 passed / 0 failed，1.3m**（1 setup + 26 smoke），本阶段为最终第 3 次全绿。
- 总报告：`overnight-work/final-report-frontend-full.md`，含每阶段结论、修复清单、截图索引、跳过与未完成清单、遗留项、提交清单。
- 阶段 10 完成。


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

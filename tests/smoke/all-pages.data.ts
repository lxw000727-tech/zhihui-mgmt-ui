export interface SmokePage {
  module: string
  chain: string
  name: string
  path: string
}

export const allPages: SmokePage[] = [
  { module: '工作台', chain: '工作台 / 首页', name: '首页', path: '/workbench/home' },
  {
    module: '销售管理',
    chain: '销售管理 / 销售业务 / 销售订单',
    name: '销售订单',
    path: '/sales/business/order'
  },
  {
    module: '销售管理',
    chain: '销售管理 / 销售业务 / 发货通知',
    name: '发货通知',
    path: '/sales/business/sales-notice'
  },
  {
    module: '销售管理',
    chain: '销售管理 / 销售业务 / 销售退货',
    name: '销售退货',
    path: '/sales/business/return'
  },
  {
    module: '销售管理',
    chain: '销售管理 / 销售业务 / 发运单',
    name: '发运单',
    path: '/sales/business/shipment'
  },
  {
    module: '销售管理',
    chain: '销售管理 / 客户档案 / 销售客户',
    name: '销售客户',
    path: '/sales/customer/customer'
  },
  {
    module: '销售管理',
    chain: '销售管理 / 客户档案 / 客户档案',
    name: '客户档案',
    path: '/sales/customer/client'
  },
  { module: '销售管理', chain: '销售管理 / 原始订单', name: '原始订单', path: '/sales/raw/order' },
  {
    module: '采购管理',
    chain: '采购管理 / 采购业务 / 采购订单',
    name: '采购订单',
    path: '/purchase/business/order'
  },
  {
    module: '采购管理',
    chain: '采购管理 / 采购业务 / 采购退货',
    name: '采购退货',
    path: '/purchase/business/return'
  },
  {
    module: '采购管理',
    chain: '采购管理 / 供应商档案 / 采购供应商',
    name: '采购供应商',
    path: '/purchase/vendor/supplier'
  },
  {
    module: '采购管理',
    chain: '采购管理 / 供应商档案 / 供应商档案',
    name: '供应商档案',
    path: '/purchase/vendor/vendor'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 物料基础 / 销售商品',
    name: '销售商品',
    path: '/production/material/product'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 物料基础 / 商品分类',
    name: '商品分类',
    path: '/production/material/product-category'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 物料基础 / 制造物料',
    name: '制造物料',
    path: '/production/material/item'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 物料基础 / 商品单位',
    name: '商品单位',
    path: '/production/material/unit'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 物料基础 / 物料产品分类',
    name: '物料产品分类',
    path: '/production/material/item-type'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 物料基础 / 计量单位',
    name: '计量单位',
    path: '/production/material/unit-measure'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 生产基础 / 工序设置',
    name: '工序设置',
    path: '/production/process/process'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 生产基础 / 工艺流程',
    name: '工艺流程',
    path: '/production/process/route'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 生产基础 / 车间设置',
    name: '车间设置',
    path: '/production/process/workstation/workshop'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 生产基础 / 工作站设置',
    name: '工作站设置',
    path: '/production/process/workstation'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 生产执行 / 生产工单',
    name: '生产工单',
    path: '/production/execution/work-order'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 生产执行 / 生产报工',
    name: '生产报工',
    path: '/production/execution/feedback'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 生产执行 / 工序流转',
    name: '工序流转',
    path: '/production/execution/card'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 生产执行 / 安灯呼叫',
    name: '安灯呼叫',
    path: '/production/execution/andon'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 生产执行 / 工作记录',
    name: '工作记录',
    path: '/production/execution/workrecord'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 生产计划 / 班组设置',
    name: '班组设置',
    path: '/production/cal/team'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 生产计划 / 排班计划',
    name: '排班计划',
    path: '/production/cal/plan'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 生产计划 / 节假日设置',
    name: '节假日设置',
    path: '/production/cal/holiday'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 生产计划 / 排班日历',
    name: '排班日历',
    path: '/production/cal/calendar'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 生产计划 / 生产排产',
    name: '生产排产',
    path: '/production/cal/task'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 设备与工具 / 设备类型',
    name: '设备类型',
    path: '/production/dv/machinery/type'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 设备与工具 / 工具类型设置',
    name: '工具类型设置',
    path: '/production/dv/tool/type'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 设备与工具 / 设备台账',
    name: '设备台账',
    path: '/production/dv/machinery'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 设备与工具 / 工装夹具台账',
    name: '工装夹具台账',
    path: '/production/dv/tool'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 设备与工具 / 点检保养项目',
    name: '点检保养项目',
    path: '/production/dv/subject'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 设备与工具 / 点检保养方案',
    name: '点检保养方案',
    path: '/production/dv/checkplan'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 设备与工具 / 点检记录',
    name: '点检记录',
    path: '/production/dv/check-record'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 设备与工具 / 保养记录',
    name: '保养记录',
    path: '/production/dv/mainten-record'
  },
  {
    module: '生产制造',
    chain: '生产制造 / 设备与工具 / 维修单',
    name: '维修单',
    path: '/production/dv/repair'
  },
  { module: '生产制造', chain: '生产制造 / MRP运算', name: 'MRP运算', path: '/production/mrp/run' },
  {
    module: '生产制造',
    chain: '生产制造 / MRP建议',
    name: 'MRP建议',
    path: '/production/mrp/suggestion'
  },
  {
    module: '质量管理',
    chain: '质量管理 / 基础设置 / 常见缺陷',
    name: '常见缺陷',
    path: '/quality/base/defect'
  },
  {
    module: '质量管理',
    chain: '质量管理 / 基础设置 / 检测项设置',
    name: '检测项设置',
    path: '/quality/base/indicator'
  },
  {
    module: '质量管理',
    chain: '质量管理 / 基础设置 / 质检方案',
    name: '质检方案',
    path: '/quality/base/template'
  },
  {
    module: '质量管理',
    chain: '质量管理 / 检验作业 / 待检任务',
    name: '待检任务',
    path: '/quality/inspection/pending-inspect'
  },
  {
    module: '质量管理',
    chain: '质量管理 / 检验作业 / 来料检验',
    name: '来料检验',
    path: '/quality/inspection/iqc'
  },
  {
    module: '质量管理',
    chain: '质量管理 / 检验作业 / 过程检验',
    name: '过程检验',
    path: '/quality/inspection/ipqc'
  },
  {
    module: '质量管理',
    chain: '质量管理 / 检验作业 / 退料检验',
    name: '退料检验',
    path: '/quality/inspection/rqc'
  },
  {
    module: '质量管理',
    chain: '质量管理 / 检验作业 / 出货检验',
    name: '出货检验',
    path: '/quality/inspection/oqc'
  },
  {
    module: '质量管理',
    chain: '质量管理 / 批次追溯',
    name: '批次追溯',
    path: '/quality/batch-trace'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 库存与基础 / 仓库档案',
    name: '仓库档案',
    path: '/warehouse/query/warehouse'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 库存与基础 / 产品库存',
    name: '产品库存',
    path: '/warehouse/query/stock'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 库存与基础 / 仓库设置',
    name: '仓库设置',
    path: '/warehouse/query/warehouse'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 库存与基础 / 库存现有量',
    name: '库存现有量',
    path: '/warehouse/query/material-stock'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 库存与基础 / 出入库明细',
    name: '出入库明细',
    path: '/warehouse/query/record'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 库存与基础 / SN 码',
    name: 'SN 码',
    path: '/warehouse/query/sn'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 库存与基础 / 条码配置',
    name: '条码配置',
    path: '/warehouse/query/barcode/config'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 库存与基础 / 赋码管理',
    name: '赋码管理',
    path: '/warehouse/query/barcode'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 入库作业 / 到货通知',
    name: '到货通知',
    path: '/warehouse/inbound/arrival-notice'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 入库作业 / 采购入库',
    name: '采购入库',
    path: '/warehouse/inbound/in'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 入库作业 / 采购入库',
    name: '采购入库',
    path: '/warehouse/inbound/item-receipt'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 入库作业 / 其它入库',
    name: '其它入库',
    path: '/warehouse/inbound/in'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 入库作业 / 产品入库',
    name: '产品入库',
    path: '/warehouse/inbound/product-receipt'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 入库作业 / 外协入库',
    name: '外协入库',
    path: '/warehouse/inbound/outsource-receipt'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 入库作业 / 杂项入库',
    name: '杂项入库',
    path: '/warehouse/inbound/misc-receipt'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 出库作业 / 销售出库',
    name: '销售出库',
    path: '/warehouse/outbound/out'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 出库作业 / 生产领料',
    name: '生产领料',
    path: '/warehouse/outbound/product-issue'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 出库作业 / 销售出库',
    name: '销售出库',
    path: '/warehouse/outbound/product-sales'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 出库作业 / 其它出库',
    name: '其它出库',
    path: '/warehouse/outbound/out'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 出库作业 / 外协发料',
    name: '外协发料',
    path: '/warehouse/outbound/outsource-issue'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 出库作业 / 杂项出库',
    name: '杂项出库',
    path: '/warehouse/outbound/misc-issue'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 出库作业 / 装箱管理',
    name: '装箱管理',
    path: '/warehouse/outbound/packages'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 退货与盘点 / 采购退货',
    name: '采购退货',
    path: '/warehouse/return/return-vendor'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 退货与盘点 / 盘点方案',
    name: '盘点方案',
    path: '/warehouse/return/plan'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 退货与盘点 / 生产退料',
    name: '生产退料',
    path: '/warehouse/return/return-issue'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 退货与盘点 / 转移调拨',
    name: '转移调拨',
    path: '/warehouse/return/transfer'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 退货与盘点 / 盘点任务',
    name: '盘点任务',
    path: '/warehouse/return/task'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 退货与盘点 / 销售退货',
    name: '销售退货',
    path: '/warehouse/return/return-sales'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 退货与盘点 / 库存调拨',
    name: '库存调拨',
    path: '/warehouse/return/move'
  },
  {
    module: '仓储管理',
    chain: '仓储管理 / 退货与盘点 / 盘点单',
    name: '盘点单',
    path: '/warehouse/return/check'
  },
  { module: '财务管理', chain: '财务管理 / 付款单', name: '付款单', path: '/finance/payment' },
  { module: '财务管理', chain: '财务管理 / 收款单', name: '收款单', path: '/finance/receipt' },
  { module: '财务管理', chain: '财务管理 / 发票管理', name: '发票管理', path: '/finance/invoice' },
  { module: '财务管理', chain: '财务管理 / 退款单', name: '退款单', path: '/finance/sale-refund' },
  { module: '财务管理', chain: '财务管理 / 结算账户', name: '结算账户', path: '/finance/account' },
  {
    module: '协同办公',
    chain: '协同办公 / 流程中心 / 流程管理',
    name: '流程管理',
    path: '/office/bpm/manager'
  },
  {
    module: '协同办公',
    chain: '协同办公 / 流程中心 / 我的流程',
    name: '我的流程',
    path: '/office/bpm/task/my'
  },
  {
    module: '协同办公',
    chain: '协同办公 / 流程中心 / 待办任务',
    name: '待办任务',
    path: '/office/bpm/task/todo'
  },
  {
    module: '协同办公',
    chain: '协同办公 / 流程中心 / 已办任务',
    name: '已办任务',
    path: '/office/bpm/task/done'
  },
  {
    module: '协同办公',
    chain: '协同办公 / 流程中心 / OA 请假',
    name: 'OA 请假',
    path: '/office/bpm/oa/leave'
  },
  {
    module: '协同办公',
    chain: '协同办公 / 公告消息 / 消息记录',
    name: '消息记录',
    path: '/office/message/notify-message'
  },
  {
    module: '协同办公',
    chain: '协同办公 / 公告消息 / 通知公告',
    name: '通知公告',
    path: '/office/message/notice'
  },
  {
    module: '协同办公',
    chain: '协同办公 / 公告消息 / 邮件中心',
    name: '邮件中心',
    path: '/office/message/mail-center'
  },
  {
    module: '协同办公',
    chain: '协同办公 / 考勤 / 考勤打卡',
    name: '考勤打卡',
    path: '/office/attendance/record'
  },
  { module: '人力资源', chain: '人力资源 / 部门管理', name: '部门管理', path: '/hr/dept' },
  { module: '人力资源', chain: '人力资源 / 岗位管理', name: '岗位管理', path: '/hr/post' },
  { module: '人力资源', chain: '人力资源 / 考勤月报', name: '考勤月报', path: '/hr/report' },
  { module: '人力资源', chain: '人力资源 / 薪酬核算', name: '薪酬核算', path: '/hr/payroll' },
  { module: '系统管理', chain: '系统管理 / 菜单管理', name: '菜单管理', path: '/system/menu' },
  { module: '系统管理', chain: '系统管理 / 字典管理', name: '字典管理', path: '/system/dict' },
  {
    module: '系统管理',
    chain: '系统管理 / 消息中心 / 站内信管理 / 模板管理',
    name: '模板管理',
    path: '/system/messages/notify/notify-template'
  },
  {
    module: '系统管理',
    chain: '系统管理 / 审计日志 / 操作日志',
    name: '操作日志',
    path: '/system/log/operate-log'
  },
  {
    module: '系统管理',
    chain: '系统管理 / 审计日志 / 登录日志',
    name: '登录日志',
    path: '/system/log/login-log'
  },
  {
    module: '系统管理',
    chain: '系统管理 / 账号与权限 / 用户管理',
    name: '用户管理',
    path: '/system/account/user'
  },
  {
    module: '系统管理',
    chain: '系统管理 / 账号与权限 / 角色管理',
    name: '角色管理',
    path: '/system/account/role'
  },
  { module: '系统管理', chain: '系统管理 / 编码规则', name: '编码规则', path: '/system/auto-code' },
  { module: '系统管理', chain: '系统管理 / 地区管理', name: '地区管理', path: '/system/area' },
  {
    module: '知识库管理',
    chain: '知识库管理 / 知识库列表',
    name: '知识库列表',
    path: '/ai-knowledge/knowledge'
  },
  {
    module: '知识库管理',
    chain: '知识库管理 / 知识文档管理',
    name: '知识文档管理',
    path: '/ai-knowledge/document'
  },
  {
    module: '知识库管理',
    chain: '知识库管理 / 召回测试',
    name: '召回测试',
    path: '/ai-knowledge/retrieval'
  },
  { module: '小普智询', chain: '小普智询', name: '小普智询', path: '/ai/chat' },
  {
    module: 'AI 大模型',
    chain: 'AI 大模型 / 控制台 / API 密钥',
    name: 'API 密钥',
    path: '/ai/console/api-key'
  },
  {
    module: 'AI 大模型',
    chain: 'AI 大模型 / 控制台 / 模型配置',
    name: '模型配置',
    path: '/ai/console/model'
  }
]

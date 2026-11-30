/**
 * ERP 销售发运单常量（数值与后端 ErpSaleShipmentDO / ErpSaleShipmentNodeDO 保持一致）
 * 文案一律走系统字典，不在此处定义中文映射
 */

/** 发运单状态 */
export const ShipmentStatus = {
  WAIT_LOAD: 0, // 待装车
  LOADED: 1, // 已装车
  TRANSIT: 2, // 在途
  FINISHED: 3, // 已完成
  CANCELED: 4 // 已取消
} as const

/** 配送方式 */
export const DeliveryMethod = {
  FACTORY: 1, // 厂家配送
  LOGISTICS: 2, // 物流托运
  VMI: 3, // 送中转仓 VMI
  PICKUP: 4 // 客户自提
} as const

/** 签收结果 */
export const ShipmentSignResult = {
  NONE: 0,
  ALL_SIGNED: 1,
  PART_SIGNED: 2,
  REJECTED: 3
} as const

/** 运输节点状态 */
export const ShipmentNodeStatus = {
  WAIT_SHIP: 0,
  LOADED: 1,
  SHIPPED: 2,
  ARRIVED: 3,
  SIGNED: 4,
  PART_SIGNED: 5,
  REJECTED: 6
} as const

/** 销售出库单审核状态：已审核（仅已审核出库单允许建发运单） */
export const SALE_OUT_STATUS_APPROVED = 20

/** 本页使用的字典类型（后端 sql/mysql/upgrade/20261129_sale_shipment.sql 中定义） */
export const SHIPMENT_DICT_TYPE = {
  STATUS: 'erp_sale_shipment_status', // 发运单状态
  DELIVERY_METHOD: 'erp_delivery_method', // 配送方式
  FREIGHT_BEAR_TYPE: 'erp_freight_bear_type', // 运费承担方
  SIGN_STATUS: 'erp_sale_sign_status', // 签收状态
  NODE_STATUS: 'erp_shipment_node_status' // 运输节点状态
} as const

/** 按钮权限标识（与后端 ErpSaleShipmentController @PreAuthorize 一致） */
export const SHIPMENT_PERMISSION = {
  QUERY: 'erp:sale-shipment:query',
  CREATE: 'erp:sale-shipment:create',
  LOAD: 'erp:sale-shipment:load',
  SHIP: 'erp:sale-shipment:ship',
  SIGN: 'erp:sale-shipment:sign',
  CANCEL: 'erp:sale-shipment:cancel',
  UPDATE: 'erp:sale-shipment:update',
  NODE: 'erp:sale-shipment:node'
} as const

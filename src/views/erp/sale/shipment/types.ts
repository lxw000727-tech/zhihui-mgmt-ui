import type { SaleOutVO } from '@/api/erp/sale/out'
import type { ShipmentId } from '@/api/erp/sale/shipment'

/** 销售出库单明细（/erp/sale-out/get 返回，字段以后端 ErpSaleOutRespVO.Item 为准） */
export interface SaleOutItemVO {
  id: ShipmentId // 出库项编号
  orderItemId?: ShipmentId
  warehouseId?: ShipmentId
  productId?: ShipmentId
  productUnitId?: ShipmentId
  count: number // 产品数量
  productName?: string
  productBarCode?: string
  productUnitName?: string
  remark?: string
}

/** 销售出库单详情（本页只用选择器与可发数量计算所需字段） */
export interface SaleOutDetailVO extends Omit<SaleOutVO, 'status'> {
  status?: number // 审核状态
  orderNo?: string // 关联订单号
  customerName?: string // 客户名称
  productNames?: string // 产品信息
  items?: SaleOutItemVO[]
}

/** 新建发运单时的明细行（可发数量 = 出库数量 - 未取消发运单已占用量） */
export interface ShipmentFormItemVO {
  outItemId: ShipmentId
  productId?: ShipmentId
  productName?: string
  productUnitName?: string
  outCount: number // 出库数量
  occupiedCount: number // 已被未取消发运单占用
  availableCount: number // 可发数量
  count?: number // 本次发运数量
  remark?: string
}

/** 签收登记行（本次数量为增量，后端按行累加） */
export interface ShipmentSignItemRowVO {
  itemId: ShipmentId
  productId?: ShipmentId
  productName?: string
  count: number // 发运数量
  signedCount: number // 已签收（累计）
  rejectedCount: number // 已拒收（累计）
  nowSigned?: number // 本次签收
  nowRejected?: number // 本次拒收
  remark?: string
}

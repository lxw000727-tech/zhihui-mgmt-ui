import request from '@/config/axios'

// Java Long 超出安全整数范围时以字符串传输。
export type ShipmentId = number | string

export interface SaleShipmentPageReqVO extends PageParam {
  no?: string
  outId?: ShipmentId
  outNo?: string
  orderNo?: string
  deliveryMethod?: number
  status?: number
  waybillNo?: string
  createTime?: string[]
}

export interface SaleShipmentCreateItemReqVO {
  outItemId: ShipmentId
  count: number
  remark?: string | null
}

export interface SaleShipmentCreateReqVO {
  outId: ShipmentId
  noticeCode?: string | null
  deliveryMethod: number // 1厂家配送自有车/2第三方物流托运/3送中转仓VMI/4客户自提
  carrierName?: string | null
  carrierId?: ShipmentId | null
  vehiclePlate?: string | null
  driverName?: string | null
  driverPhone?: string | null
  waybillNo?: string | null
  pickupPerson?: string | null
  pickupPhone?: string | null
  destWarehouseId?: ShipmentId | null
  consigneeName?: string | null
  consigneeTelephone?: string | null
  consigneeAddress?: string | null
  freightAmount?: number | null
  freightBearType?: number | null
  remark?: string | null
  items: SaleShipmentCreateItemReqVO[]
}

export interface SaleShipmentSignItemReqVO {
  itemId: ShipmentId
  signedCount?: number | null
  rejectedCount?: number | null
  remark?: string | null
}

export interface SaleShipmentSignReqVO {
  id: ShipmentId
  signPerson: string
  finish?: boolean | null
  items: SaleShipmentSignItemReqVO[]
}

interface ShipmentNodeCreateBase {
  id: ShipmentId
  occurTime: number // 毫秒时间戳
  location?: string | null
  remark?: string | null
  /** @deprecated 仅兼容旧请求，服务端固定为 1（手工登记）。 */
  source?: number | null
  finish?: boolean | null
}

export type ShipmentNodeCreateReqVO = ShipmentNodeCreateBase &
  (
    | {
        nodeStatus: 1 | 2 | 3
        signItems?: SaleShipmentSignItemReqVO[] | null
        signPerson?: string | null
      }
    | {
        nodeStatus: 4 | 5 | 6
        signItems: SaleShipmentSignItemReqVO[]
        signPerson: string
      }
  )

// 响应中的时间均为毫秒时间戳。
interface ShipmentAuditFields {
  createTime: number
  updateTime: number
  creator: string | null
  updater: string | null
  deleted: boolean
}

export interface ShipmentNodeVO extends ShipmentAuditFields {
  id: ShipmentId
  shipmentId: ShipmentId
  shipmentNo: string
  nodeStatus: number // 0待发运/1已装车/2已发运运输中/3已到达/4已签收/5部分签收/6拒收
  occurTime: number
  location: string | null
  remark: string | null
  source: number // 1手工登记/2系统自动
}

export interface ShipmentItemVO extends ShipmentAuditFields {
  id: ShipmentId
  shipmentId: ShipmentId
  outItemId: ShipmentId
  orderItemId: ShipmentId | null
  productId: ShipmentId | null
  productUnitId: ShipmentId | null
  warehouseId: ShipmentId | null
  count: number
  signedCount: number
  rejectedCount: number
  remark: string | null
}

export interface SaleShipmentVO {
  id: ShipmentId
  no: string
  outId: ShipmentId
  outNo: string | null
  orderId: ShipmentId | null
  orderNo: string | null
  batchNo: number | null
  noticeCode: string | null
  customerId: ShipmentId | null
  customerName: string | null
  deliveryMethod: number
  carrierName: string | null
  carrierId: ShipmentId | null
  vehiclePlate: string | null
  driverName: string | null
  driverPhone: string | null
  waybillNo: string | null
  pickupPerson: string | null
  pickupPhone: string | null
  destWarehouseId: ShipmentId | null
  destWarehouseName: string | null
  consigneeName: string | null
  consigneeTelephone: string | null
  consigneeAddress: string | null
  totalCount: number | null
  loadTime: number | null
  shipTime: number | null
  signTime: number | null
  signPerson: string | null
  signResult: number // 0未签收/1全部签收/2部分签收/3拒收
  status: number // 0待装车/1已装车待发运/2在途/3已完成/4已取消
  freightAmount: number | null
  freightBearType: number | null
  freightPaymentNo: string | null
  freightReceiptNo: string | null
  returnNo: string | null
  fileUrl: string | null
  remark: string | null
  currentNode: number | null
  currentNodeTime: number | null
  createTime: number
  items: ShipmentItemVO[] | null // 仅详情接口填充明细
}

export interface SaleShipmentDetailVO extends SaleShipmentVO {
  items: ShipmentItemVO[]
}

export interface SaleShipmentPageRespVO {
  list: SaleShipmentVO[]
  total: number | string
}

export interface SaleVmiStatsRespVO {
  productId: ShipmentId
  productName: string | null
  destWarehouseId: ShipmentId
  destWarehouseName: string | null
  consignmentTransitCount: number
  consignmentStockCount: number
}

export const SaleShipmentApi = {
  // 查询发运单分页
  getSaleShipmentPage: (params: SaleShipmentPageReqVO) => {
    return request.get<SaleShipmentPageRespVO>({ url: '/erp/sale-shipment/page', params })
  },

  // 查询发运单详情（含明细）
  getSaleShipment: (id: ShipmentId) => {
    return request.get<SaleShipmentDetailVO | null>({
      url: '/erp/sale-shipment/get',
      params: { id }
    })
  },

  // 创建发运单（一出库单可拆多张，数量守恒超量整单拒绝）
  createSaleShipment: (data: SaleShipmentCreateReqVO) => {
    return request.post<ShipmentId>({ url: '/erp/sale-shipment/create', data })
  },

  // 装车（自提单装车即全量签收，不经历在途）
  updateLoad: (id: ShipmentId) => {
    return request.put<boolean>({ url: '/erp/sale-shipment/load', params: { id } })
  },

  // 发运（方式2运单号可空后补；发运后单向回填 MES 承运信息）
  updateShip: (id: ShipmentId) => {
    return request.put<boolean>({ url: '/erp/sale-shipment/ship', params: { id } })
  },

  // 签收登记（逐行登记签收和拒收增量，累计不超发运数量；finish=true 时每行签收+拒收必须等于发运数量，否则报错；
  // 未点完成且增量全为 0 时后端拒绝）
  signSaleShipment: (data: SaleShipmentSignReqVO) => {
    return request.put<boolean>({ url: '/erp/sale-shipment/sign', data })
  },

  // 取消发运单（仅待装车/已装车可取消）
  cancelSaleShipment: (id: ShipmentId) => {
    return request.put<boolean>({ url: '/erp/sale-shipment/cancel', params: { id } })
  },

  // 补录运单号（仅方式2、状态为1/2/3，不变更状态）
  updateWaybill: (id: ShipmentId, waybillNo: string) => {
    return request.put<boolean>({
      url: '/erp/sale-shipment/update-waybill',
      params: { id, waybillNo }
    })
  },

  // 人工回填拒收退货单号（仅签收结果为3）
  updateReturnNo: (id: ShipmentId, returnNo: string) => {
    return request.put<boolean>({
      url: '/erp/sale-shipment/update-return-no',
      params: { id, returnNo }
    })
  },

  // 待补录运单号清单（方式2、状态为1/2、运单号为空）
  getWaybillPendingList: () => {
    return request.get<SaleShipmentVO[]>({ url: '/erp/sale-shipment/waybill-pending' })
  },

  // 手工登记运输节点，按原值发送时间、地点和备注。联动操作可能返回 null。
  addShipmentNode: (data: ShipmentNodeCreateReqVO) => {
    return request.put<ShipmentId | null>({ url: '/erp/sale-shipment/add-node', data })
  },

  // 获得发运单节点时间线（发生时间、编号正序）
  getShipmentTimeline: (id: ShipmentId) => {
    return request.get<ShipmentNodeVO[]>({ url: '/erp/sale-shipment/timeline', params: { id } })
  },

  // 寄售（VMI）统计（寄售在途和寄售库存，按产品和中转仓聚合）
  getVmiStats: () => {
    return request.get<SaleVmiStatsRespVO[]>({ url: '/erp/sale-shipment/vmi-stats' })
  }
}

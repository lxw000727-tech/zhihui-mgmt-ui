import request from '@/config/axios'

// 拓普定制 · 第⑥项 C2 原始订单层 API
// 契约来源：后端 /erp/raw-order/*、/erp/customer-item-map/*（commit 55f2d27c）

/** 原始订单明细行 */
export interface RawOrderItemVO {
  id: number
  lineNo: number
  customerItemCode: string
  productId?: number
  productName?: string
  productBarCode?: string
  quantity: number
  customerPrice?: number
  deliveryDate?: string | number[]
  status: number
  convertedQuantity?: number // 已转有效量（反向映射为负自动扣减）
  remainingQuantity?: number // 剩余可转量
  convertedOrderCount?: number // 已生成系统单数量（去重）
  convertedOrderNos?: string // 已生成系统单号（逗号分隔）
}

/** 原始订单 */
export interface RawOrderVO {
  id: number
  customerNo: string
  customerId: number
  customerName: string
  sourceChannel?: string
  docType: number
  version: number
  fileUrl?: string
  receivedTime?: number
  status: number
  remark?: string
  creator?: string
  createTime?: number
  items?: RawOrderItemVO[]
}

/** 接收 / 修正入参 */
export interface RawOrderSaveReqVO {
  id?: number
  customerNo: string
  customerId: number
  sourceChannel?: string
  docType: number
  fileUrl?: string
  receivedTime?: number
  remark?: string
  expectedVersion?: number
  items: RawOrderSaveItemVO[]
}

export interface RawOrderSaveItemVO {
  id?: number
  lineNo?: number
  customerItemCode?: string
  productId?: number
  quantity: number
  customerPrice?: number
  deliveryDate?: string
}

/** 行级转换入参 */
export interface RawOrderConvertReqVO {
  rawOrderId: number
  idempotencyKey: string
  orderTime: number
  accountId?: number
  saleUserId?: number
  discountPercent?: number
  remark?: string
  items: RawOrderConvertItemVO[]
}

export interface RawOrderConvertItemVO {
  rawItemId: number
  quantity: number
  productPrice: number
  taxPercent?: number
  remark?: string
}

/** 关闭结果 */
export interface RawOrderCloseRespVO {
  id: number
  customerNo: string
  version: number
  status: number
  pendingSaleOrders: { id: number; no: string; status: number; outCount: number }[]
}

/** 版本差异 */
export interface RawOrderVersionDiffVO {
  oldId: number
  newId: number
  oldVersion: number
  newVersion: number
  changes: {
    type: string
    lineNo?: number
    customerItemCode?: string
    field?: string
    oldValue?: string
    newValue?: string
    source?: string
  }[]
}

/** 客户物料匹配建议 */
export interface RawOrderMatchSuggestionVO {
  productId: number
  productName: string
  productBarCode: string
  matchType: string
}

/** 单据类型 */
export const RAW_ORDER_DOC_TYPE = {
  REQUISITION_PLAN: 1,
  PURCHASE_ORDER: 2
} as const

export const RAW_ORDER_DOC_TYPE_LABELS: Record<number, string> = {
  [RAW_ORDER_DOC_TYPE.REQUISITION_PLAN]: '要货计划',
  [RAW_ORDER_DOC_TYPE.PURCHASE_ORDER]: '采购订单'
}

/** 主单状态 */
export const RAW_ORDER_STATUS = {
  PENDING: 0,
  PARTIAL: 1,
  CONVERTED: 2,
  CLOSED: 3,
  VOIDED: 4
} as const

export const RAW_ORDER_STATUS_LABELS: Record<number, string> = {
  [RAW_ORDER_STATUS.PENDING]: '未转',
  [RAW_ORDER_STATUS.PARTIAL]: '部分转',
  [RAW_ORDER_STATUS.CONVERTED]: '全转',
  [RAW_ORDER_STATUS.CLOSED]: '关闭',
  [RAW_ORDER_STATUS.VOIDED]: '作废'
}

/** 明细行状态 */
export const RAW_ORDER_ITEM_STATUS_LABELS: Record<number, string> = {
  0: '未转',
  1: '部分转',
  2: '全转',
  3: '取消',
  4: '关闭'
}

const formatDateValue = (value: any): string => {
  if (Array.isArray(value)) {
    const [year, month, day] = value
    return year
      ? `${year}-${String(month ?? 1).padStart(2, '0')}-${String(day ?? 1).padStart(2, '0')}`
      : '-'
  }
  return value ?? '-'
}

export const formatRawOrderDate = formatDateValue

/** 客户物料对照 */
export interface CustomerItemMapVO {
  id: number
  customerId: number
  customerName?: string
  customerItemCode: string
  productId: number
  productName?: string
  effectiveStart: string
  effectiveEnd?: string
  status: number
}

export const CustomerItemMapApi = {
  getPage: async (params: any) => {
    return await request.get({ url: `/erp/customer-item-map/page`, params })
  }
}

/** ERP 原始订单 API */
export const RawOrderApi = {
  getPage: async (params: any) => {
    return await request.get({ url: `/erp/raw-order/page`, params })
  },
  getOverdue: async (params: any) => {
    return await request.get({ url: `/erp/raw-order/overdue`, params })
  },
  getRawOrder: async (id: number) => {
    return await request.get({ url: `/erp/raw-order/get?id=` + id })
  },
  receive: async (data: RawOrderSaveReqVO) => {
    return await request.post({ url: `/erp/raw-order/receive`, data })
  },
  revise: async (data: RawOrderSaveReqVO) => {
    return await request.put({ url: `/erp/raw-order/revise`, data })
  },
  convert: async (data: RawOrderConvertReqVO) => {
    return await request.post({ url: `/erp/raw-order/convert`, data })
  },
  close: async (id: number) => {
    return await request.put({ url: `/erp/raw-order/close?id=` + id })
  },
  voidOrder: async (id: number, reason: string) => {
    return await request.put({ url: `/erp/raw-order/void`, data: { id, reason } })
  },
  reopen: async (id: number) => {
    return await request.put({ url: `/erp/raw-order/open?id=` + id })
  },
  getVersionList: async (params: { customerId: number; customerNo: string; docType: number }) => {
    return await request.get({ url: `/erp/raw-order/version-list`, params })
  },
  getVersionDiff: async (oldId: number, newId: number) => {
    return await request.get({ url: `/erp/raw-order/version-diff`, params: { oldId, newId } })
  },
  getTraceBySaleOrder: async (saleOrderId: number) => {
    return await request.get({
      url: `/erp/raw-order/trace-by-sale-order`,
      params: { saleOrderId }
    })
  },
  reverseBySaleOrder: async (saleOrderId: number, reason?: string) => {
    return await request.post({
      url: `/erp/raw-order/reverse-by-sale-order`,
      params: { saleOrderId, reason }
    })
  },
  getMatchSuggestions: async (customerId: number, customerItemCode: string) => {
    return await request.get({
      url: `/erp/raw-order/match-suggestions`,
      params: { customerId, customerItemCode }
    })
  }
}
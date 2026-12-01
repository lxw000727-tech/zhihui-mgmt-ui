import request from '@/config/axios'

/**
 * 拓普定制 · 第④项 MRP（物料需求运算）API
 * 契约来源：后端 OpenAPI /v3/api-docs/erp（ErpMrpController）
 * 建议转正式单：请购 → 采购订单草稿（convert-purchase）、工单 → 生产工单（convert-work-order），
 * 两接口同属 erp:mrp:convert 权限。
 */

/** MRP 运算批次 */
export interface MrpRunVO {
  id: number // 编号
  no: string // 运算单号
  status: number // 状态：0 已计算、1 已生成建议、2 已作废
  demandScope: string // 需求范围快照（订单号列表）
  runTime: string // 运算时间
  remark: string // 备注
  createTime: string // 创建时间
}

/** MRP 建议（请购 / 工单） */
export interface MrpSuggestionVO {
  id: number // 编号
  runId: number // 运算批次编号
  suggestionType: number // 建议类型：1 请购、2 工单
  productId: number // ERP 产品编号
  itemCode: string // 物料编码
  grossCount: number // 毛需求（计算快照）
  stockAvailable: number // 可用量（库存 - 预留，计算快照）
  transitCount: number // 采购在途（计算快照）
  netCount: number // 净需求（计算快照）
  suggestCount: number // 建议量
  sourceOrderNos: string // 需求来源订单号
  status: number // 状态：0 待确认、1 已转正式单、2 已作废
  bizNo: string // 转出的正式单号
  createTime: string // 创建时间
}

/** 执行运算入参 */
export interface MrpGenerateReqVO {
  orderNos?: string[] // 参与的销售订单号；为空表示全部已审核未关闭订单
  remark?: string // 备注
}

/** 执行运算返回 */
export interface MrpGenerateRespVO {
  runId: number // 运算批次编号
  no: string // 运算单号
  suggestionCount: number // 建议总数
  purchaseCount: number // 请购建议数
  workOrderCount: number // 工单建议数
}

/** 修改建议量入参 */
export interface MrpSuggestionUpdateCountReqVO {
  id: number // 编号
  suggestCount: number // 建议量
}

/** 请购建议转采购订单草稿入参 */
export interface MrpConvertPurchaseReqVO {
  suggestionId: number // 建议编号
  supplierId: number // 供应商编号（必填，由调用方指定，后端不做默认）
  accountId?: number // 结算账户编号
  remark?: string // 备注
}

/** 请购建议转采购订单草稿返回 */
export interface MrpConvertPurchaseRespVO {
  orderId: number // 采购订单编号
  orderNo: string // 采购订单号
}

/** 工单建议转生产工单入参 */
export interface MrpConvertWorkOrderReqVO {
  suggestionId: number // 建议编号
  orderId: number // 来源销售订单编号（须在该建议的需求来源中）
}

/** 工单建议转生产工单返回 */
export interface MrpConvertWorkOrderRespVO {
  createdCount: number // 生成工单数量
  skippedCount: number // 跳过行数
  workOrderCodes: string[] // 生成工单号列表
  bizNo: string // 回填到建议的正式单号
}

export const MrpApi = {
  /** 执行 MRP 运算并生成建议 */
  generate: async (data: MrpGenerateReqVO): Promise<MrpGenerateRespVO> => {
    return await request.post({ url: '/erp/mrp/run/generate', data })
  },
  /** 运算批次分页 */
  getRunPage: async (params: any) => {
    return await request.get({ url: '/erp/mrp/run/page', params })
  },
  /** 运算批次详情 */
  getRun: async (id: number): Promise<MrpRunVO> => {
    return await request.get({ url: '/erp/mrp/run/get', params: { id } })
  },
  /** 建议分页 */
  getSuggestionPage: async (params: any) => {
    return await request.get({ url: '/erp/mrp/suggestion/page', params })
  },
  /** 建议详情 */
  getSuggestion: async (id: number): Promise<MrpSuggestionVO> => {
    return await request.get({ url: '/erp/mrp/suggestion/get', params: { id } })
  },
  /** 修改建议量 */
  updateSuggestionCount: async (data: MrpSuggestionUpdateCountReqVO) => {
    return await request.put({ url: '/erp/mrp/suggestion/update-count', data })
  },
  /** 作废建议 */
  voidSuggestion: async (id: number) => {
    return await request.put({ url: '/erp/mrp/suggestion/void', params: { id } })
  },
  /** 请购建议转采购订单草稿（erp:mrp:convert） */
  convertPurchase: async (data: MrpConvertPurchaseReqVO): Promise<MrpConvertPurchaseRespVO> => {
    return await request.post({ url: '/erp/mrp/suggestion/convert-purchase', data })
  },
  /** 工单建议转生产工单（erp:mrp:convert） */
  convertWorkOrder: async (
    data: MrpConvertWorkOrderReqVO
  ): Promise<MrpConvertWorkOrderRespVO> => {
    return await request.post({ url: '/erp/mrp/suggestion/convert-work-order', data })
  }
}

/** 建议类型文案 */
export const MRP_SUGGESTION_TYPE = {
  PURCHASE: 1,
  WORK_ORDER: 2
} as const

export const MRP_SUGGESTION_TYPE_LABELS: Record<number, string> = {
  [MRP_SUGGESTION_TYPE.PURCHASE]: '请购建议',
  [MRP_SUGGESTION_TYPE.WORK_ORDER]: '工单建议'
}

/** 建议状态文案：0 待确认、1 已转正式单、2 已作废 */
export const MRP_SUGGESTION_STATUS_LABELS: Record<number, string> = {
  0: '待确认',
  1: '已转正式单',
  2: '已作废'
}

/** 批次状态文案：0 已计算、1 已生成建议、2 已作废 */
export const MRP_RUN_STATUS_LABELS: Record<number, string> = {
  0: '已计算',
  1: '已生成建议',
  2: '已作废'
}

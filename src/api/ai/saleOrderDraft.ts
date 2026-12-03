import request from '@/config/axios'

/** AI 起草销售订单草稿（后端 AiSaleOrderDraftRespVO） */
export interface AiSaleOrderDraftContentItem {
  productId?: number
  productName?: string
  productUnitId?: number
  count?: number
  price?: number
}

export interface AiSaleOrderDraftContent {
  customerId?: number
  customerName?: string
  remark?: string
  items?: AiSaleOrderDraftContentItem[]
}

export interface AiSaleOrderDraftVO {
  id: number
  sourceText: string
  aiDraftFlag: number
  status: number
  submittedOrderId?: number | null
  content: AiSaleOrderDraftContent
}

export interface AiSaleOrderDraftSubmitReqVO {
  id: number
  customerId?: number
  customerName?: string
  remark?: string
  items?: AiSaleOrderDraftContentItem[]
}

export interface AiSaleOrderDraftSubmitResult {
  draftId: number
  orderId: number
  orderNo?: string
  duplicated: boolean
}

export interface AiSaleOrderDraftPageReqVO {
  pageNo: number
  pageSize: number
  status?: number
  createTime?: string[]
}

export interface AiSaleOrderDraftPageVO {
  id: number
  createTime: string
  sourceSummary: string
  customerId?: number
  customerName?: string
  totalAmount?: number
  itemCount?: number
  status: number
  submittedOrderId?: number | null
  submittedOrderNo?: string | null
}

/** 起草（登录即可，草稿归属当前用户） */
export const createAiSaleOrderDraft = (content: string, conversationId?: number) => {
  return request.post<AiSaleOrderDraftVO>({
    url: '/ai/sale-order/draft/create',
    data: { content, conversationId }
  })
}

/** 我的草稿分页（普通用户仅本人，super_admin 全部） */
export const getAiSaleOrderDraftPage = (params: AiSaleOrderDraftPageReqVO) => {
  return request.get<{ list: AiSaleOrderDraftPageVO[]; total: number }>({
    url: '/ai/sale-order/draft/page',
    params
  })
}

/** 查询草稿（后端校验起草人/管理员） */
export const getAiSaleOrderDraft = (id: number, silentError = false) => {
  return request.get<AiSaleOrderDraftVO>({
    url: '/ai/sale-order/draft/get',
    params: { id },
    silentError
  })
}

/** 提交草稿（复用手工建单 erp:sale-order:create 权限与校验） */
export const submitAiSaleOrderDraft = (data: AiSaleOrderDraftSubmitReqVO) => {
  return request.post<AiSaleOrderDraftSubmitResult>({
    url: '/ai/sale-order/draft/submit',
    data
  })
}

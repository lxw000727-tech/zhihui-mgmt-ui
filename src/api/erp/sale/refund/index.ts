import request from '@/config/axios'

// 平台定制：ERP 售后退款单 VO
export interface SaleRefundVO {
  id: number // 编号
  no: string // 退款单号
  returnId: number // 销售退货单编号
  returnNo: string // 销售退货单号
  orderId: number // 销售订单编号
  orderNo: string // 销售订单号
  customerId: number // 客户编号
  customerName: string // 客户名称
  accountId: number // 结算账户编号
  refundPrice: number // 退款金额，单位：元
  status: number // 退款状态：0待退款、1成功、2失败可重试、3取消
  failReason: string // 失败原因
  receiptId: number // 冲抵收款单编号
  refundTime: Date // 退款成功时间
  invoiceRedFlag: number // 红冲标记：0无需红冲、1待红冲、2已红冲
  remark: string // 备注
  createTime: Date // 创建时间
}

// 平台定制：ERP 售后退款单状态
export const SaleRefundStatusEnum = {
  WAIT: 0, // 待退款
  SUCCESS: 1, // 成功
  FAIL: 2, // 失败可重试
  CANCEL: 3 // 取消
} as const

// 平台定制：ERP 售后退款单红冲标记
export const SaleRefundInvoiceRedFlagEnum = {
  NONE: 0, // 无需红冲
  PENDING: 1, // 待红冲
  DONE: 2 // 已红冲
} as const

// 平台定制：ERP 售后退款单「创建」请求体（与后端 SaleRefundCreateReqVO 同口径）
// 注意：后端不存在 retry_count / refund_user_id / file_url 字段，前端表单不得出现
export interface SaleRefundCreateReqVO {
  returnId: number // 销售退货单编号（仅限已审核退货单）
  refundPrice: number // 退款金额，单位：元
  accountId: number // 结算账户编号（后端创建时不校验、执行时才失败，前端必须拦住）
  remark?: string // 备注
}

// 平台定制：退货单「确认退款完成」预览 VO（与后端 SaleReturnRefundFinishPreviewRespVO 同口径）
export interface SaleReturnRefundFinishPreviewVO {
  returnId: number // 销售退货单编号
  refundedPrice: number // 累计已退金额，单位：元
  capAmount: number // 应退上限，单位：元
  remainingAmount: number // 差额（应退上限 - 累计已退），单位：元
  canConfirm: boolean // 是否允许确认
  blockReason?: string // 不允许确认时的原因（canConfirm=false 时有值）
}

// 平台定制：ERP 售后退款单 API
export const SaleRefundApi = {
  // 查询售后退款单分页
  getSaleRefundPage: async (params: any) => {
    return await request.get({ url: `/erp/sale-refund/page`, params })
  },

  // 查询售后退款单详情
  getSaleRefund: async (id: number) => {
    return await request.get({ url: `/erp/sale-refund/get?id=` + id })
  },

  // 创建售后退款单（待退款）
  createSaleRefund: async (data: SaleRefundCreateReqVO) => {
    return await request.post({ url: `/erp/sale-refund/create`, data })
  },

  // 执行退款（失败可重试状态同样走此接口重试）
  executeSaleRefund: async (id: number) => {
    return await request.put({ url: `/erp/sale-refund/execute?id=` + id })
  },

  // 取消退款单（仅待退款/失败可重试可取消）
  cancelSaleRefund: async (id: number) => {
    return await request.put({ url: `/erp/sale-refund/cancel?id=` + id })
  },

  // 设置红冲标记（0无需红冲、1待红冲、2已红冲）
  updateSaleRefundInvoiceRedFlag: async (id: number, invoiceRedFlag: number) => {
    return await request.put({
      url: `/erp/sale-refund/update-invoice-red-flag`,
      params: { id, invoiceRedFlag }
    })
  }
}

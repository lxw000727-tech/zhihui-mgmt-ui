import request from '@/config/axios'

// 拓普定制 · ERP 财务发票 VO（与后端 ErpFinanceInvoiceRespVO 同口径）
export interface FinanceInvoiceVO {
  id: number // 编号
  invoiceType: number // 发票类型：1 销项 2 进项
  invoiceNo: string // 发票号码
  invoiceCode?: string // 发票代码
  issueDate: string // 开票日期
  bizType: number // 业务类型：1 销售出库 2 采购入库
  bizId: number // 业务单据编号
  bizNo?: string // 业务单据号
  orderId?: number // 订单编号
  orderNo?: string // 订单号
  partyId?: number // 往来单位编号
  partyName?: string // 往来单位名称
  amountWithoutTax: number // 不含税金额
  taxAmount: number // 税额
  totalAmount: number // 价税合计
  isRed: number // 是否红字：0 蓝字 1 红字
  originalInvoiceId?: number // 原蓝字发票编号
  refundId?: number // 退款单编号
  refundNo?: string // 退款单号
  status: number // 状态：0 正常 1 已作废
  fileUrl?: string // 发票附件
  remark?: string // 备注
  createTime?: string // 创建时间
}

// 拓普定制 · 登记蓝字发票入参（与后端 ErpFinanceInvoiceSaveReqVO 同口径）
export interface FinanceInvoiceSaveReqVO {
  invoiceType: number // 1 销项 / 2 进项（须与 bizType 匹配）
  invoiceNo: string
  invoiceCode?: string
  issueDate: string
  bizType: number // 1 销售出库 / 2 采购入库
  bizId: number
  partyId?: number
  partyName?: string
  amountWithoutTax: number
  taxAmount: number
  totalAmount: number
  fileUrl?: string
  remark?: string
}

// 拓普定制 · 登记红字发票入参（与后端 ErpFinanceInvoiceRedReqVO 同口径，金额传正数）
export interface FinanceInvoiceRedReqVO {
  invoiceNo: string
  invoiceCode?: string
  issueDate: string
  originalInvoiceId: number
  refundId: number
  amountWithoutTax: number
  taxAmount: number
  totalAmount: number
  fileUrl?: string
  remark?: string
}

// 拓普定制 · 发票类型
export const FINANCE_INVOICE_TYPE = {
  OUTPUT: 1, // 销项
  INPUT: 2 // 进项
} as const

export const FINANCE_INVOICE_TYPE_LABELS: Record<number, string> = {
  [FINANCE_INVOICE_TYPE.OUTPUT]: '销项',
  [FINANCE_INVOICE_TYPE.INPUT]: '进项'
}

// 拓普定制 · 发票业务类型
export const FINANCE_INVOICE_BIZ_TYPE = {
  SALE_OUT: 1, // 销售出库
  PURCHASE_IN: 2 // 采购入库
} as const

export const FINANCE_INVOICE_BIZ_TYPE_LABELS: Record<number, string> = {
  [FINANCE_INVOICE_BIZ_TYPE.SALE_OUT]: '销售出库',
  [FINANCE_INVOICE_BIZ_TYPE.PURCHASE_IN]: '采购入库'
}

/** 后端 LocalDate 序列化为数组（如 [2026,12,2]），统一显示为 YYYY-MM-DD */
export const formatInvoiceDate = (value: any): string => {
  if (Array.isArray(value)) {
    const [year, month, day] = value
    if (!year) return '-'
    return `${year}-${String(month ?? 1).padStart(2, '0')}-${String(day ?? 1).padStart(2, '0')}`
  }
  return value ? String(value).slice(0, 10) : '-'
}

// 拓普定制 · 发票状态
export const FINANCE_INVOICE_STATUS = {
  NORMAL: 0,
  VOIDED: 1
} as const

export const FINANCE_INVOICE_STATUS_LABELS: Record<number, string> = {
  [FINANCE_INVOICE_STATUS.NORMAL]: '正常',
  [FINANCE_INVOICE_STATUS.VOIDED]: '已作废'
}

// 拓普定制 · ERP 财务发票 API
export const FinanceInvoiceApi = {
  /** 查询发票分页 */
  getInvoicePage: async (params: any) => {
    return await request.get({ url: `/erp/finance-invoice/page`, params })
  },

  /** 查询发票详情 */
  getInvoice: async (id: number) => {
    return await request.get({ url: `/erp/finance-invoice/get?id=` + id })
  },

  /** 登记蓝字发票 */
  createBlueInvoice: async (data: FinanceInvoiceSaveReqVO) => {
    return await request.post({ url: `/erp/finance-invoice/create-blue`, data })
  },

  /** 登记红字发票 */
  createRedInvoice: async (data: FinanceInvoiceRedReqVO) => {
    return await request.post({ url: `/erp/finance-invoice/create-red`, data })
  },

  /** 作废发票 */
  voidInvoice: async (id: number) => {
    return await request.put({ url: `/erp/finance-invoice/void?id=` + id })
  }
}
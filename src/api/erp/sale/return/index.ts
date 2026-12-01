import request from '@/config/axios'
import type { SaleReturnRefundFinishPreviewVO } from '@/api/erp/sale/refund'

// ERP 销售退货 VO
export interface SaleReturnVO {
  id: number // 销售退货编号
  no: string // 销售退货号
  customerId: number // 客户编号
  returnTime: Date // 退货时间
  totalCount: number // 合计数量
  totalPrice: number // 合计金额，单位：元
  status: number // 状态
  remark: string // 备注
  afterSaleType: number // 售后类型：1退货退款、2仅退款
  goodsFinished: boolean // 货物环节完成标记（服务层回写）
  refundFinished: boolean // 退款环节完成标记（服务层回写）
  closed: boolean // 售后是否关闭
  // ---- 以下为分页/详情接口实际返回、原声明遗漏的只读字段（B4 补齐，均为可选）----
  orderId?: number // 销售订单编号
  orderNo?: string // 销售订单号
  customerName?: string // 客户名称（回显）
  accountId?: number // 结算账户编号
  refundPrice?: number // 已退金额，单位：元（历史字段，口径已被下面三字段取代）
  // ---- 拓普定制 · F1 退款金额三数（列表 VO 与 refund-finish-preview 同源，均可选）----
  capAmount?: number // 应退金额（应退上限），单位：元
  refundedPrice?: number // 累计已退金额，单位：元
  remainingAmount?: number // 未退金额（应退上限 - 累计已退），单位：元
  refundStatus?: number // 退款状态：0未退款、1部分退款、2全部退款
  productNames?: string // 产品信息（回显）
  creatorName?: string // 创建人名称（回显）
}

// ERP 销售退货 API
export const SaleReturnApi = {
  // 查询销售退货分页
  getSaleReturnPage: async (params: any) => {
    return await request.get({ url: `/erp/sale-return/page`, params })
  },

  // 查询销售退货详情
  getSaleReturn: async (id: number) => {
    return await request.get({ url: `/erp/sale-return/get?id=` + id })
  },

  // 新增销售退货
  createSaleReturn: async (data: SaleReturnVO) => {
    return await request.post({ url: `/erp/sale-return/create`, data })
  },

  // 修改销售退货
  updateSaleReturn: async (data: SaleReturnVO) => {
    return await request.put({ url: `/erp/sale-return/update`, data })
  },

  // 更新销售退货的状态
  updateSaleReturnStatus: async (id: number, status: number) => {
    return await request.put({
      url: `/erp/sale-return/update-status`,
      params: {
        id,
        status
      }
    })
  },

  // 拓普定制：关闭售后（货物环节与退款环节均完成才允许）
  closeSaleReturn: async (id: number) => {
    return await request.put({ url: `/erp/sale-return/close?id=` + id })
  },

  // 拓普定制：开启售后
  openSaleReturn: async (id: number) => {
    return await request.put({ url: `/erp/sale-return/open?id=` + id })
  },

  // 拓普定制（B4 收口）：「确认退款完成」预览（累计已退 / 应退上限 / 差额 / 可否确认）
  getRefundFinishPreview: async (id: number): Promise<SaleReturnRefundFinishPreviewVO> => {
    return await request.get({ url: `/erp/sale-return/refund-finish-preview`, params: { id } })
  },

  // 拓普定制（B4 收口）：确认退款完成（剩余金额视为不再退付）
  confirmRefundFinished: async (data: { id: number; remark?: string }) => {
    return await request.put({ url: `/erp/sale-return/confirm-refund-finished`, data })
  },

  // 删除销售退货
  deleteSaleReturn: async (ids: number[]) => {
    return await request.delete({
      url: `/erp/sale-return/delete`,
      params: {
        ids: ids.join(',')
      }
    })
  },

  // 导出销售退货 Excel
  exportSaleReturn: async (params: any) => {
    return await request.download({ url: `/erp/sale-return/export-excel`, params })
  }
}

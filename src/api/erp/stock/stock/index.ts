import request from '@/config/axios'

// ERP 产品库存 VO
export interface StockVO {
  // 编号
  id: number
  // 产品编号
  productId: number
  // 仓库编号
  warehouseId: number
  // 平台定制：采购在途数量（Σ 已审核采购订单行 count-in_count，负数截断 0）
  transitCount: number
  // 库存数量
  count: number
  // 产品名称（列表 VO 返回，用于在途明细标题）
  productName?: string
}

// ERP 产品库存 API
export const StockApi = {
  // 查询产品库存分页
  getStockPage: async (params: any) => {
    return await request.get({ url: `/erp/stock/page`, params })
  },

  // 查询产品库存详情
  getStock: async (id: number) => {
    return await request.get({ url: `/erp/stock/get?id=` + id })
  },

  // 查询产品库存详情
  getStock2: async (productId: number, warehouseId: number) => {
    return await request.get({ url: `/erp/stock/get`, params: { productId, warehouseId } })
  },

  // 获得产品库存数量
  getStockCount: async (productId: number) => {
    return await request.get({ url: `/erp/stock/get-count`, params: { productId } })
  },

  // 平台定制：获得采购在途明细（订单号/供应商/未到数量）
  getPurchaseTransitDetail: async (productId: number) => {
    return await request.get({ url: `/erp/stock/transit-detail`, params: { productId } })
  },

  // 导出产品库存 Excel
  exportStock: async (params) => {
    return await request.download({ url: `/erp/stock/export-excel`, params })
  }
}

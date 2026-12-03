import request from '@/config/axios'

/** 库存对账差异记录（后端 ErpStockReconDiffDO） */
export interface StockReconDiffVO {
  id: number
  batchNo: string
  checkType: 'STOCK_COUNT' | 'RESERVED_COUNT'
  productId: number
  warehouseId: number
  ledgerValue: number
  calculatedValue: number
  diffValue: number
  checkTime: string
  remark?: string
  createTime?: string
}

export interface StockReconPageReqVO {
  pageNo: number
  pageSize: number
  batchNo?: string
  checkType?: string
  productId?: number
  warehouseId?: number
}

/** 对账差异分页（只读；权限 erp:stock:query） */
export const getStockReconPage = (params: StockReconPageReqVO) => {
  return request.get({ url: '/erp/stock-recon/page', params })
}

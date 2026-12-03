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
  status?: number
  handlerId?: number
  handleTime?: string
  handleRemark?: string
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

export interface StockReconDisposeReqVO {
  id: number
  status: 1 | 2
  remark?: string
}

/** 处置差异（仅待处理可流转；权限 erp:stock-recon:dispose） */
export const disposeStockRecon = (data: StockReconDisposeReqVO) => {
  return request.put({
    url: '/erp/stock-recon/disposition',
    data,
    silentError: true,
    rejectWithCode: true
  })
}

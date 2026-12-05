import request from '@/config/axios'

export interface SaleOrderImportTaskVO {
  id: number
  fileName: string
  status: 'TODO' | 'PROCESSING' | 'DONE' | 'PARTIAL_FAILED' | 'FAILED'
  totalRows: number
  successRows: number
  failedRows: number
  errorMsg?: string
  createTime: string
}

export interface SaleOrderImportRowVO {
  id: number
  rowNo: number
  status: 'TODO' | 'DONE' | 'FAILED'
  customerName?: string
  productName?: string
  quantity?: string
  price?: string
  orderId?: number
  errorCode?: number
  errorMsg?: string
}

// 上传并创建导入任务（同人同文件幂等）
export const uploadSaleOrderImport = async (file: File) => {
  const formData = new FormData()
  formData.append('file', file)
  return await request.upload({ url: '/erp/sale-order/import/upload', data: formData })
}

export const getSaleOrderImportTaskPage = async (params: PageParam) => {
  return await request.get({ url: '/erp/sale-order/import/task/page', params })
}

export const getSaleOrderImportRows = async (taskId: number) => {
  return await request.get({ url: '/erp/sale-order/import/task/rows', params: { taskId } })
}

// 模板下载（blob）
export const downloadSaleOrderImportTemplate = () => {
  window.open('/admin-api/erp/sale-order/import/template', '_blank')
}

// 结果文件下载（带鉴权，用 axios blob）
export const downloadSaleOrderImportResult = async (taskId: number) => {
  return await request.download({ url: '/erp/sale-order/import/task/result', params: { taskId } })
}

export const IMPORT_STATUS_OPTIONS = [
  { label: '待处理', value: 'TODO', tag: 'info' },
  { label: '处理中', value: 'PROCESSING', tag: 'warning' },
  { label: '完成', value: 'DONE', tag: 'success' },
  { label: '部分失败', value: 'PARTIAL_FAILED', tag: 'warning' },
  { label: '失败', value: 'FAILED', tag: 'danger' }
] as const
import request from '@/config/axios'

/**
 * ⑩ 工作台数据层（只消费既有接口，不新增后端契约）
 *
 * 统一带 silentError：即使权限判断失误导致 403，也不会弹任何 toast（L132）。
 * 分页拉取仅用于工作台聚合展示，页数上限见 MAX_PAGES。
 */

export interface WorkbenchSaleOutVO {
  id: number | string
  no: string
  status: number
  totalCount: number
  totalPrice: number
  receiptPrice: number
  outTime: number
  customerName?: string
}

export interface WorkbenchShipmentVO {
  id: number | string
  no: string
  outId: number | string
  status: number
  signResult: number
  totalCount: number | null
  createTime: number
  customerName?: string
}

export interface WorkbenchPurchaseOrderVO {
  id: number | string
  no: string
  status: number
  totalCount: number
  inCount?: number
  returnCount?: number
  supplierName?: string
}

export interface WorkbenchTimelineNodeVO {
  id: number | string
  shipmentId: number | string
  shipmentNo: string
  nodeStatus: number
  occurTime: number
  location: string | null
  remark: string | null
}

const PAGE_SIZE = 100
const MAX_PAGES = 30

/** 按页拉全量（上限 MAX_PAGES 页，超出则截断并在控制台提示） */
const fetchAll = async (url: string, params: Record<string, any> = {}) => {
  const list: any[] = []
  let pageNo = 1
  while (pageNo <= MAX_PAGES) {
    const res = await request.get({
      url,
      params: { ...params, pageNo, pageSize: PAGE_SIZE },
      silentError: true
    })
    const rows = res?.list || []
    list.push(...rows)
    const total = Number(res?.total || 0)
    if (rows.length === 0 || list.length >= total) {
      break
    }
    pageNo++
  }
  if (pageNo > MAX_PAGES) {
    console.warn(`[workbench] ${url} 超过 ${MAX_PAGES} 页，已截断聚合结果`)
  }
  return list
}

export const WorkbenchApi = {
  /** 已审核销售出库单（status=20） */
  getAllSaleOuts: () =>
    fetchAll('/erp/sale-out/page', { status: 20 }) as Promise<WorkbenchSaleOutVO[]>,
  /** 全部发运单（用于待发运/待签收/追踪） */
  getAllShipments: () => fetchAll('/erp/sale-shipment/page') as Promise<WorkbenchShipmentVO[]>,
  /** 已审核采购订单（status=20） */
  getAllPurchaseOrders: () =>
    fetchAll('/erp/purchase-order/page', { status: 20 }) as Promise<WorkbenchPurchaseOrderVO[]>,
  /** 发运单节点时间线 */
  getShipmentTimeline: (id: number | string) =>
    request.get({
      url: '/erp/sale-shipment/timeline',
      params: { id },
      silentError: true
    }) as Promise<WorkbenchTimelineNodeVO[]>
}
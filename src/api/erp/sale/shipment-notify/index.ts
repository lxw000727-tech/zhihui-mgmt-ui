import request from '@/config/axios'

export interface ShipmentNotifyPageReqVO extends PageParam {
  readStatus?: boolean
  nodeType?: string
  shipmentNo?: string
}

export interface ShipmentNotifyRespVO {
  id: number
  shipmentId: number
  shipmentNo?: string
  orderId?: number
  orderNo?: string
  nodeType: 'LOADED' | 'SHIPPED' | 'SIGNED'
  nodeTime?: string
  title: string
  content: string
  readStatus: boolean
  readTime?: string
  createTime: string
}

// 我的发运通知（倒序分页，服务端按当前登录用户过滤）
export const getMyShipmentNotifyPage = async (params: ShipmentNotifyPageReqVO) => {
  return await request.get({ url: '/erp/shipment-notify/my-page', params })
}

export const getShipmentNotifyUnreadCount = async () => {
  return await request.get({ url: '/erp/shipment-notify/unread-count' })
}

export const markShipmentNotifyRead = async (id: number) => {
  return await request.put({ url: '/erp/shipment-notify/read?id=' + id })
}

export const markAllShipmentNotifyRead = async () => {
  return await request.put({ url: '/erp/shipment-notify/read-all' })
}

export const SHIPMENT_NOTIFY_NODE_OPTIONS = [
  { label: '已装车', value: 'LOADED', tag: 'info' },
  { label: '已发运', value: 'SHIPPED', tag: 'warning' },
  { label: '已签收', value: 'SIGNED', tag: 'success' }
] as const
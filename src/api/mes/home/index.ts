import request from '@/config/axios'

// MES 首页汇总统计 VO
export interface MesHomeSummaryVO {
  workOrderActiveCount: number
  workOrderPrepareCount: number
  workOrderFinishedCount: number
  todayOutput: number
  yesterdayOutput: number
  todayQualifiedQuantity: number
  todayUnqualifiedQuantity: number
  machineryTotal: number
  machineryProducing: number
  machineryStop: number
  machineryMaintenance: number
  andonActiveCount: number
  repairActiveCount: number
  itemCount: number
  supplierCount: number
  customerCount: number
  purchaseOrderCount: number
  saleOrderCount: number
}

// MES 工单状态分布 VO
export interface MesHomeWorkOrderStatusVO {
  status: number
  statusName: string
  count: number
}

// MES 生产趋势 VO
export interface MesHomeProductionTrendVO {
  date: string
  quantity: number
  qualifiedQuantity: number
  unqualifiedQuantity: number
}

// MES 首页 部门工单统计 VO
export interface MesHomeDeptWorkOrderVO {
  deptName: string
  count: number
}

// MES 首页 质量检验汇总 VO
export interface MesHomeQualityVO {
  typeName: string
  checkQuantity: number
  qualifiedQuantity: number
  passRate: number
}

// MES 首页 库存数量Top VO
export interface MesHomeStockTopVO {
  itemCode: string
  itemName: string
  quantity: number
}

// MES 首页 出入库趋势 VO
export interface MesHomeIoTrendVO {
  date: string
  inQuantity: number
  outQuantity: number
}

// MES 首页统计 API
export const MesHomeStatisticsApi = {
  // 获得首页汇总统计
  getHomeSummary: async (): Promise<MesHomeSummaryVO> => {
    return await request.get({ url: `/mes/home-statistics/summary` })
  },

  // 获得工单状态分布
  getWorkOrderStatusDistribution: async (): Promise<MesHomeWorkOrderStatusVO[]> => {
    return await request.get({ url: `/mes/home-statistics/work-order-status` })
  },

  // 获得生产趋势
  getProductionTrend: async (days?: number): Promise<MesHomeProductionTrendVO[]> => {
    return await request.get({ url: `/mes/home-statistics/production-trend`, params: { days } })
  },

  // 获得各部门工单数量分布
  getDeptWorkOrderDistribution: async (): Promise<MesHomeDeptWorkOrderVO[]> => {
    return await request.get({ url: `/mes/home-statistics/dept-work-orders` })
  },

  // 获得质量检验汇总
  getQualitySummary: async (): Promise<MesHomeQualityVO[]> => {
    return await request.get({ url: `/mes/home-statistics/quality-summary` })
  },

  // 获得库存数量Top10
  getStockTop10: async (): Promise<MesHomeStockTopVO[]> => {
    return await request.get({ url: `/mes/home-statistics/stock-top` })
  },

  // 获得出入库趋势
  getIoTrend: async (days?: number): Promise<MesHomeIoTrendVO[]> => {
    return await request.get({ url: `/mes/home-statistics/io-trend`, params: { days } })
  }
}

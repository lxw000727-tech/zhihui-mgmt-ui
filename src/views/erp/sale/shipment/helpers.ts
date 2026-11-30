import { SaleShipmentApi, type ShipmentId, type SaleShipmentVO } from '@/api/erp/sale/shipment'
import { DeliveryMethod, ShipmentNodeStatus, ShipmentSignResult, ShipmentStatus } from './constants'
import type { SaleOutDetailVO } from './types'

/** 浮点数量比较容差 */
const COUNT_EPSILON = 1e-6

const ALL_NODE_STATUSES = [
  ShipmentNodeStatus.LOADED,
  ShipmentNodeStatus.SHIPPED,
  ShipmentNodeStatus.ARRIVED,
  ShipmentNodeStatus.SIGNED,
  ShipmentNodeStatus.PART_SIGNED,
  ShipmentNodeStatus.REJECTED
]

/** 节点是否允许登记（按发运单状态 + 里程碑前进） */
const isNodeStatusAllowed = (nodeStatus: number, status: number, milestone: number) => {
  if (nodeStatus === ShipmentNodeStatus.LOADED) {
    return status === ShipmentStatus.WAIT_LOAD
  }
  if (nodeStatus === ShipmentNodeStatus.SHIPPED) {
    return status === ShipmentStatus.LOADED
  }
  if (status !== ShipmentStatus.TRANSIT) {
    return false
  }
  if (nodeStatus === ShipmentNodeStatus.PART_SIGNED || nodeStatus === ShipmentNodeStatus.REJECTED) {
    // 与后端 ErpSaleShipmentNodeServiceImpl.registerNode 同口径：过程节点只要求里程碑 ≥ 2（已发运）
    return milestone >= ShipmentNodeStatus.SHIPPED
  }
  return true
}

/**
 * 可登记的运输节点：与后端 ErpSaleShipmentNodeServiceImpl.registerNode 的前进规则一致
 * 1）节点 1 要求待装车、节点 2 要求已装车、其余要求在途；已取消/已完成的单不可登记任何节点；
 * 2）里程碑节点（1/2/3/4）只许前进；5/6 过程节点要求里程碑 ≥ 2（已发运/运输中或已到达），未发运不可登记
 */
export const getEligibleNodeStatuses = (row: {
  status: number
  currentNode?: number | null
}): number[] => {
  if (row.status === ShipmentStatus.CANCELED || row.status === ShipmentStatus.FINISHED) {
    return []
  }
  // 头字段 currentNode 仅随里程碑节点（<=4）推进；大于 4 时说明已到达
  const currentNode = row.currentNode ?? 0
  const milestone =
    currentNode > ShipmentNodeStatus.ARRIVED ? ShipmentNodeStatus.ARRIVED : currentNode
  return ALL_NODE_STATUSES.filter(
    (nodeStatus) => isNodeStatusAllowed(nodeStatus, row.status, milestone) && nodeStatus > milestone
  )
}

/** 是否可登记「到达」节点 */
export const canArrive = (row: SaleShipmentVO) =>
  getEligibleNodeStatuses(row).includes(ShipmentNodeStatus.ARRIVED)

/** 是否可取消：仅待装车/已装车 */
export const canCancel = (row: SaleShipmentVO) =>
  row.status === ShipmentStatus.WAIT_LOAD || row.status === ShipmentStatus.LOADED

/** 是否可补录运单号：仅方式2、状态 ∈ 已装车/在途/已完成 */
export const canUpdateWaybill = (row: SaleShipmentVO) =>
  row.deliveryMethod === DeliveryMethod.LOGISTICS &&
  ([ShipmentStatus.LOADED, ShipmentStatus.TRANSIT, ShipmentStatus.FINISHED] as number[]).includes(
    row.status
  )

/** 是否可回填退货单号：仅签收结果为拒收 */
export const canUpdateReturnNo = (row: SaleShipmentVO) =>
  row.signResult === ShipmentSignResult.REJECTED

/** 是否可签收登记：在途才可签收；自提单在装车动作内自动完成，不经历本入口 */
export const canSign = (row: SaleShipmentVO) =>
  row.status === ShipmentStatus.TRANSIT && row.deliveryMethod !== DeliveryMethod.PICKUP

/** 出库明细可发数量 = 出库数量 - 未取消发运单占用量（与后端建单校验同口径，最小为 0） */
export const calcAvailableCount = (
  outCount: number | undefined,
  occupiedCount: number | undefined
) => Math.max(Number(outCount ?? 0) - Number(occupiedCount ?? 0), 0)

/**
 * 按出库明细汇总未取消发运单的已占用数量（key = 出库明细 id）
 * 后端无「可发数量」接口：分页取该出库单下的发运单，再逐单取明细累加
 */
export const getOccupiedCountMap = async (outId: ShipmentId) => {
  const occupiedMap = new Map<string, number>()
  const pageSize = 100
  for (let pageNo = 1; ; pageNo++) {
    const page = await SaleShipmentApi.getSaleShipmentPage({ outId, pageNo, pageSize })
    const activeList = (page.list ?? []).filter((item) => item.status !== ShipmentStatus.CANCELED)
    const details = await Promise.all(
      activeList.map((item) => SaleShipmentApi.getSaleShipment(item.id))
    )
    details.forEach((detail) =>
      (detail?.items ?? []).forEach((item) => {
        const key = String(item.outItemId)
        occupiedMap.set(key, (occupiedMap.get(key) ?? 0) + Number(item.count ?? 0))
      })
    )
    if (page.list.length < pageSize || pageNo * pageSize >= Number(page.total)) {
      break
    }
  }
  return occupiedMap
}

/** 出库单是否仍有可发明细：任一行可发数量 > 0 即为有；全部为 0 视为已发完 */
export const hasAvailableItems = async (out: Pick<SaleOutDetailVO, 'id' | 'items'>) => {
  const occupiedMap = await getOccupiedCountMap(out.id)
  return (out.items ?? []).some((item) => {
    const availableCount = calcAvailableCount(item.count, occupiedMap.get(String(item.id)))
    return availableCount > COUNT_EPSILON
  })
}

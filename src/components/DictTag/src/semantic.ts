/**
 * DictTag 语义映射层（03 §3 状态标签规范）
 *
 * 色义（全站统一）：
 *   draft  草稿/待处理/未开始/已取消/已作废 → 灰
 *   active 进行中/处理中                → 蓝
 *   done   完成/成功                     → 绿
 *   error  异常/失败/驳回（仅需人介入的事）→ 红
 *
 * 实现方式：不改 system_dict_data 的 colorType（字典数据不动），语义在前端收口。
 * 优先级：显式映射表（dictType + value）> label 关键词兜底 > null（沿用字典原色）。
 */
export type StatusSemantic = 'draft' | 'active' | 'done' | 'error'

/**
 * 显式映射：dictType → { value: semantic }。
 * 首批接入字典（销售订单状态、采购订单状态、ERP 出/入库审核状态、MES 出/入库单据状态、
 * 生产工单状态、发运状态/运输节点状态/签收结果）在 D 期页面接入时按字典实际值登记。
 */
export const EXPLICIT_SEMANTIC: Record<string, Record<string, StatusSemantic>> = {}

/**
 * 关键词兜底表（§3.2），按顺序匹配、先命中先得：
 * - 「取消/作废」归灰档（裁定：取消是正常终态，不是异常）
 * - 以「未」开头一律灰档（避免「未完成」被「完成」误判为绿）
 * - 「部分」一律蓝档（避免「部分完成」被误判为绿）
 */
const KEYWORD_RULES: Array<[RegExp, StatusSemantic]> = [
  [/驳回|异常|超期|逾期|红冲|失败|错误/, 'error'],
  [/^未/, 'draft'],
  [/部分/, 'active'],
  [/完成|已审|已签|已入|已出|全部|成功|通过|已关闭|已关|已入账/, 'done'],
  [/进行|在途|生产中|处理中|审核中|执行中|运行中/, 'active'],
  [/草稿|待|未|取消|作废|停用|失效/, 'draft']
]

export const SEMANTIC_CLASS: Record<StatusSemantic, string> = {
  draft: 'ap-status--draft',
  active: 'ap-status--active',
  done: 'ap-status--done',
  error: 'ap-status--error'
}

/** 解析语义档位；未命中返回 null（调用方沿用字典原色） */
export const resolveSemantic = (
  dictType: string,
  value: string | number | boolean,
  label: string
): StatusSemantic | null => {
  const explicit = EXPLICIT_SEMANTIC[dictType]?.[String(value)]
  if (explicit) return explicit
  const text = (label || '').trim()
  if (!text) return null
  for (const [rule, semantic] of KEYWORD_RULES) {
    if (rule.test(text)) return semantic
  }
  return null
}

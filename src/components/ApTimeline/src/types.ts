import type { StatusSemantic } from '@/components/DictTag/src/semantic'

/** 时间线项（03 §C8）：组件只认 items 数组 */
export interface ApTimelineItem {
  title: string
  time?: string
  description?: string
  /** 语义档位：draft 灰 / active 蓝 / done 绿 / error 红，默认 done */
  status?: StatusSemantic
}

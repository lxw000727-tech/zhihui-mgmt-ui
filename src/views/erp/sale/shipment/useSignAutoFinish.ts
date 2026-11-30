import { computed, ref, watch } from 'vue'
import type { ShipmentSignItemRowVO } from './types'

/** 单行是否签满：已签 + 本次签收 + 已拒 + 本次拒收 = 发运数量 */
export const isSignRowFilled = (row: ShipmentSignItemRowVO) =>
  Math.abs(
    Number(row.signedCount ?? 0) +
      Number(row.nowSigned ?? 0) +
      Number(row.rejectedCount ?? 0) +
      Number(row.nowRejected ?? 0) -
      Number(row.count ?? 0)
  ) <= 1e-6

/** 全部签满：有明细且每一行都签满 */
export const isSignItemsAllFilled = (items: ShipmentSignItemRowVO[]) =>
  items.length > 0 && items.every(isSignRowFilled)

/**
 * 签满自动勾选「完成签收」（签收登记与签收类节点共用）
 * - 触发：由未签满变为全部签满（含打开表单时已签满、点「余量全部签收」、手改数量）→ 自动勾上
 * - 取消：签满状态下用户手动关闭开关 → 本次打开表单内不再自动勾回
 * - 解除：数量变动导致离开签满态 → 重新允许自动勾选（再次签满时会再勾上）
 */
export const useSignAutoFinish = (
  getItems: () => ShipmentSignItemRowVO[],
  form: { finish: boolean }
) => {
  const isAllFilled = computed(() => isSignItemsAllFilled(getItems()))
  const suppressed = ref(false) // 用户手动取消后置 true，离开签满态时复位
  /** 提示「已全部签满，将完成签收」：签满且开关为开时显示；用户手动关闭后不再显示 */
  const showAutoFinishHint = computed(() => isAllFilled.value && form.finish)

  watch(isAllFilled, (filled) => {
    if (filled) {
      if (!suppressed.value) {
        form.finish = true
      }
    } else {
      suppressed.value = false
    }
  })

  /** 开关 change（仅用户操作触发）：签满态下手动关闭 → 本次不再自动勾回 */
  const onFinishChange = (value: boolean | string | number) => {
    if (!value && isAllFilled.value) {
      suppressed.value = true
    }
  }

  /** 每次打开表单时调用，复位手动取消标记 */
  const resetAutoFinish = () => {
    suppressed.value = false
  }

  return { isAllFilled, showAutoFinishHint, onFinishChange, resetAutoFinish }
}

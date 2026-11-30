/** 行操作项（03 §4）：组件只认 label/onClick/类型 */
export interface RowAction {
  label: string
  onClick?: () => void
  /** 按钮类型；danger 在下拉中呈红色 */
  type?: 'primary' | 'success' | 'warning' | 'info' | 'danger'
  /** 为 true 不渲染（页面按权限/状态计算） */
  hidden?: boolean
  disabled?: boolean
  /** 有值则点击前弹二次确认，值为确认文案 */
  confirm?: string
}

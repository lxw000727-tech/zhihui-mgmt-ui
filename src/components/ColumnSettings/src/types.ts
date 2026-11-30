/** 列设置项（02 规范 S9）：组件只认识 key/label */
export interface ColumnItem {
  /** 唯一键（页面上以此匹配 el-table-column 的 prop） */
  key: string
  label: string
  /** 默认是否可见，默认 true */
  visible?: boolean
}

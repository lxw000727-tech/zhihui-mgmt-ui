import request from '@/config/axios'

// 员工薪酬 VO
export interface HrPayrollVO {
  id: number
  month: string
  userId: number
  nickname: string
  deptName: string
  postName: string
  baseSalary: number
  postAllowance: number
  overtimePay: number
  attendanceDeduction: number
  grossSalary: number
  socialInsurance: number
  incomeTax: number
  netSalary: number
  status: number
  payTime?: string
  remark?: string
}

// 员工薪酬 API（人事核算 → 财务复核 → 发放）
export const HrPayrollApi = {
  // 分页查询某月工资表
  getPage: async (month: string, status?: number): Promise<HrPayrollVO[]> => {
    return await request.get({ url: `/system/hr-payroll/page`, params: { month, status } }).then(
      (res) => res.list as HrPayrollVO[]
    )
  },

  // 生成某月工资表草稿（人事）
  generateMonth: async (month: string): Promise<boolean> => {
    return await request.post({ url: `/system/hr-payroll/generate-month?month=${month}` })
  },

  // 编辑草稿工资项（人事）
  updatePayroll: async (data: {
    id: number
    baseSalary: number
    postAllowance: number
    overtimePay: number
    attendanceDeduction: number
    remark?: string
  }): Promise<boolean> => {
    return await request.put({ url: `/system/hr-payroll/update`, data })
  },

  // 提交核算：整月草稿 → 待财务复核（人事）
  submitMonth: async (month: string): Promise<boolean> => {
    return await request.put({ url: `/system/hr-payroll/submit?month=${month}` })
  },

  // 财务复核：通过 → 待发放 / 驳回 → 草稿
  reviewMonth: async (month: string, pass: boolean): Promise<boolean> => {
    return await request.put({
      url: `/system/hr-payroll/review?month=${month}&pass=${pass}`
    })
  },

  // 财务确认发放
  payMonth: async (month: string): Promise<boolean> => {
    return await request.put({ url: `/system/hr-payroll/pay?month=${month}` })
  },

  // 某月各状态数量汇总
  getStatusSummary: async (month: string): Promise<Record<string, number>> => {
    return await request.get({ url: `/system/hr-payroll/status-summary`, params: { month } })
  }
}

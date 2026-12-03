import request from '@/config/axios'

export interface AiAuditDailyStatsVO {
  date: string
  totalCalls: number
  distinctUsers: number
  refusedCount: number
  auditTypeCounts: Record<string, number>
  toolCounts?: Record<string, number>
  unsupportedMetrics: string[]
}

/** AI 审计按日聚合（仅当前租户；跨度 ≤92 天） */
export const getAiAuditDailyStats = (startDate: string, endDate: string) => {
  return request.get<AiAuditDailyStatsVO[]>({
    url: '/ai/audit/daily-stats',
    params: { startDate, endDate },
    silentError: true,
    rejectWithCode: true
  })
}

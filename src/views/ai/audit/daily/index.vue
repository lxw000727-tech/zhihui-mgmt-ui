<!-- AI 可观测：按日审计聚合（只读） -->
<template>
  <ContentWrap>
    <div class="mb-15px flex flex-wrap items-center gap-12px">
      <div class="text-18px font-600">AI 可观测</div>
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        value-format="YYYY-MM-DD"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        :clearable="false"
        class="!w-260px"
      />
      <el-button type="primary" :loading="loading" @click="handleQuery">查询</el-button>
      <span class="text-12px text-gray-500">单次跨度上限 92 天（按日聚合，仅当前租户）</span>
    </div>
  </ContentWrap>

  <template v-if="forbidden">
    <ContentWrap>
      <el-empty description="无权查看 AI 可观测数据">
        <el-button @click="router.push('/workbench/home')">返回工作台</el-button>
      </el-empty>
    </ContentWrap>
  </template>
  <template v-else>
    <el-alert
      v-if="loadError"
      :title="loadError"
      type="error"
      :closable="false"
      show-icon
      class="mb-15px"
    />
    <el-row :gutter="16" class="mb-15px">
      <el-col v-for="card in summaryCards" :key="card.label" :xs="12" :sm="12" :md="6">
        <el-card shadow="never">
          <div class="text-13px text-gray-500">{{ card.label }}</div>
          <div class="mt-6px text-26px font-700">{{ card.value }}</div>
          <div v-if="card.hint" class="mt-4px text-12px text-gray-400">{{ card.hint }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-alert
      v-if="unsupportedMetrics.length > 0"
      type="warning"
      :closable="false"
      show-icon
      class="mb-15px"
    >
      <template #title>未采集指标（接口如实声明，页面不展示为 0）</template>
      <div class="mt-6px">
        <el-tag
          v-for="item in unsupportedMetrics"
          :key="item"
          type="warning"
          effect="plain"
          class="mr-8px mb-4px"
        >
          {{ metricLabel(item) }}
        </el-tag>
      </div>
    </el-alert>

    <ContentWrap>
      <el-table v-loading="loading" :data="rows" :stripe="true" :show-overflow-tooltip="true">
        <el-table-column label="日期" prop="date" width="120" align="center" />
        <el-table-column label="调用总数" prop="totalCalls" width="110" align="right" />
        <el-table-column label="独立用户（日）" prop="distinctUsers" width="130" align="right" />
        <el-table-column label="拒答总数" prop="refusedCount" width="110" align="right" />
        <el-table-column label="审计类型分布（后端原值）" min-width="360">
          <template #default="{ row }">
            <el-tag
              v-for="(count, type) in row.auditTypeCounts"
              :key="type"
              size="small"
              effect="plain"
              class="mr-6px mb-4px"
            >
              {{ type }}：{{ count }}
            </el-tag>
            <span
              v-if="!row.auditTypeCounts || Object.keys(row.auditTypeCounts).length === 0"
              class="text-gray-400"
            >
              暂无
            </span>
          </template>
        </el-table-column>
      </el-table>
      <el-empty
        v-if="!loading && rows.length === 0"
        description="所选区间暂无审计数据"
        :image-size="70"
      />
    </ContentWrap>
  </template>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { AiAuditDailyStatsVO, getAiAuditDailyStats } from '@/api/ai/audit'

defineOptions({ name: 'AiAuditDaily' })

const router = useRouter()
const message = useMessage()
const loading = ref(false)
const forbidden = ref(false)
const loadError = ref('')
const rows = ref<AiAuditDailyStatsVO[]>([])
const dateRange = ref<string[]>([
  dayjs().subtract(13, 'day').format('YYYY-MM-DD'),
  dayjs().format('YYYY-MM-DD')
])

const summaryCards = computed(() => {
  const totalCalls = rows.value.reduce((sum, row) => sum + Number(row.totalCalls || 0), 0)
  const totalUsers = rows.value.reduce((sum, row) => sum + Number(row.distinctUsers || 0), 0)
  const refused = rows.value.reduce((sum, row) => sum + Number(row.refusedCount || 0), 0)
  return [
    { label: '区间总调用', value: totalCalls.toLocaleString('zh-CN') },
    {
      label: '独立用户',
      value: totalUsers.toLocaleString('zh-CN'),
      hint: '按日去重后合计，跨日可能重复'
    },
    { label: '拒答总数', value: refused.toLocaleString('zh-CN') },
    { label: '有数据天数', value: rows.value.length }
  ]
})

const unsupportedMetrics = computed(() => {
  const set = new Set<string>()
  rows.value.forEach((row) => (row.unsupportedMetrics || []).forEach((item) => set.add(item)))
  return [...set]
})

const metricLabel = (key: string) =>
  (
    ({
      toolCounts: '工具调用数（toolCounts）',
      truncationCount: '截断次数（truncationCount）',
      iterationLimitCount: '迭代上限次数（iterationLimitCount）',
      quotaRejectedCount: '配额拒绝次数（quotaRejectedCount）'
    }) as Record<string, string>
  )[key] || key

const load = async () => {
  const [startDate, endDate] = dateRange.value || []
  if (!startDate || !endDate) {
    message.warning('请选择日期范围')
    return
  }
  const days = dayjs(endDate).diff(dayjs(startDate), 'day') + 1
  if (days > 92) {
    message.warning('日期跨度不能超过 92 天')
    return
  }
  loading.value = true
  forbidden.value = false
  loadError.value = ''
  try {
    rows.value = (await getAiAuditDailyStats(startDate, endDate)) || []
  } catch (error: any) {
    rows.value = []
    if (error?.code === 403) {
      forbidden.value = true
    } else {
      loadError.value = error?.message || '审计数据加载失败'
    }
  } finally {
    loading.value = false
  }
}

const handleQuery = () => load()

onMounted(load)
</script>

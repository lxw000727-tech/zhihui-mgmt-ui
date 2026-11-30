<template>
  <ContentWrap>
    <!-- 统计卡片 -->
    <el-row :gutter="16" class="mb-15px">
      <el-col :span="6" v-for="item in summaryCards" :key="item.label">
        <el-card shadow="hover">
          <div class="text-14px text-gray-500">{{ item.label }}</div>
          <div class="text-24px font-bold mt-5px" :style="{ color: item.color }">{{ item.value }}</div>
        </el-card>
      </el-col>
    </el-row>
    <!-- 查询 -->
    <el-form :inline="true" class="-mb-15px">
      <el-form-item label="月份">
        <el-date-picker v-model="month" type="month" placeholder="选择月份" value-format="YYYY-MM" :clearable="false" class="!w-140px" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="getReport"><Icon icon="ep:search" class="mr-5px" /> 查询</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" show-overflow-tooltip>
      <el-table-column label="员工" align="center" prop="userName" width="110" fixed="left" />
      <el-table-column label="部门" align="center" prop="deptName" width="120" />
      <el-table-column label="上班打卡" align="center" prop="clockInCount" width="100" />
      <el-table-column label="下班打卡" align="center" prop="clockOutCount" width="100" />
      <el-table-column label="正常" align="center" prop="normalCount" width="90">
        <template #default="{ row }"><span class="text-green-600">{{ row.normalCount }}</span></template>
      </el-table-column>
      <el-table-column label="迟到" align="center" prop="lateCount" width="90">
        <template #default="{ row }"><span class="text-red-600">{{ row.lateCount }}</span></template>
      </el-table-column>
      <el-table-column label="早退" align="center" prop="earlyCount" width="90">
        <template #default="{ row }"><span class="text-orange-500">{{ row.earlyCount }}</span></template>
      </el-table-column>
      <el-table-column label="请假(天)" align="center" prop="leaveDays" width="100" />
      <el-table-column label="出差(天)" align="center" prop="travelDays" width="100" />
      <el-table-column label="缺勤(天)" align="center" prop="absentDays" width="100">
        <template #default="{ row }"><span class="text-red-600">{{ row.absentDays }}</span></template>
      </el-table-column>
    </el-table>
    <Pagination
      :total="total"
      v-model:page="pageNo"
      v-model:limit="pageSize"
      @pagination="getReport"
    />
  </ContentWrap>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { getAttendanceMonthReport, OaAttendanceMonthReportVO } from '@/api/oa/attendance'

defineOptions({ name: 'OaAttendanceReport' })

const loading = ref(true)
const list = ref<OaAttendanceMonthReportVO[]>([])
const total = ref(0)
const pageNo = ref(1)
const pageSize = ref(20)
const month = ref(dayjs().format('YYYY-MM'))

const summaryCards = computed(() => {
  const clockIn = list.value.reduce((s, r) => s + (r.clockInCount || 0), 0)
  const late = list.value.reduce((s, r) => s + (r.lateCount || 0), 0)
  const early = list.value.reduce((s, r) => s + (r.earlyCount || 0), 0)
  const absent = list.value.reduce((s, r) => s + (r.absentDays || 0), 0)
  return [
    { label: '上班打卡总次数', value: clockIn, color: '#409eff' },
    { label: '迟到次数', value: late, color: '#e6a23c' },
    { label: '早退次数', value: early, color: '#f56c6c' },
    { label: '缺勤总天数', value: absent, color: '#f56c6c' }
  ]
})

const getReport = async () => {
  loading.value = true
  try {
    const [year, m] = month.value.split('-').map(Number)
    const data = await getAttendanceMonthReport({ year, month: m })
    // 前端分页
    total.value = data.length
    list.value = data.slice((pageNo.value - 1) * pageSize.value, pageNo.value * pageSize.value)
  } finally {
    loading.value = false
  }
}

watch(pageNo, getReport)

onMounted(() => {
  getReport()
})
</script>

<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form :inline="true" :model="queryParams" class="-mb-15px">
      <el-form-item label="考勤类型">
        <el-select v-model="queryParams.type" placeholder="请选择" clearable class="!w-120px">
          <el-option label="上班打卡" :value="1" />
          <el-option label="下班打卡" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="打卡状态">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable class="!w-120px">
          <el-option label="正常" :value="1" />
          <el-option label="迟到" :value="2" />
          <el-option label="早退" :value="3" />
          <el-option label="请假" :value="4" />
          <el-option label="出差" :value="5" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="编号" align="center" prop="id" width="80" />
      <el-table-column label="员工" align="center" prop="userName" width="120" />
      <el-table-column label="部门" align="center" prop="deptName" width="140" />
      <el-table-column label="考勤类型" align="center" prop="type" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.type === 1 ? 'success' : 'primary'">
            {{ scope.row.type === 1 ? '上班打卡' : '下班打卡' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="打卡状态" align="center" prop="status" width="100">
        <template #default="scope">
          <el-tag :type="statusTagType(scope.row.status)">{{
            statusText(scope.row.status)
          }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column
        label="打卡时间"
        align="center"
        prop="attendanceTime"
        :formatter="dateFormatter"
        width="180"
      />
      <el-table-column label="备注" align="center" prop="remark" />
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { getAttendancePage, OaAttendanceVO } from '@/api/oa/attendance'

defineOptions({ name: 'OaAttendanceRecord' })

const loading = ref(true)
const list = ref<OaAttendanceVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  type: undefined as number | undefined,
  status: undefined as number | undefined
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await getAttendancePage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryParams.type = undefined
  queryParams.status = undefined
  handleQuery()
}

const statusText = (status: number) =>
  ({ 1: '正常', 2: '迟到', 3: '早退', 4: '请假', 5: '出差' })[status] ?? '未知'

const statusTagType = (status: number): 'success' | 'warning' | 'info' =>
  (({ 1: 'success', 2: 'warning', 3: 'warning', 4: 'info', 5: 'info' }) as const)[status] ?? 'info'

onMounted(() => {
  getList()
})
</script>

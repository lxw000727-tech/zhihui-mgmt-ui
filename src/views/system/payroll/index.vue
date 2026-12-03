<!-- 薪酬核算 - 人事核算 → 财务复核 → 发放（敏感：仅人事管理员/财务管理员/总经理可见） -->
<template>
  <ContentWrap>
    <!-- 月份选择与月度操作 -->
    <div class="flex items-center justify-between flex-wrap gap-3">
      <div class="flex items-center gap-2">
        <span class="text-14px font-500">工资月份</span>
        <el-date-picker
          v-model="monthPick"
          type="month"
          value-format="YYYY-MM"
          placeholder="选择月份"
          :clearable="false"
          @change="reload"
        />
        <el-tag v-for="(v, k) in statusSummary" :key="k" class="ml-2" type="info" effect="plain">
          {{ k }}：{{ v }}
        </el-tag>
      </div>
      <div class="flex items-center gap-2">
        <el-button
          v-hasPermi="['system:hr-payroll:create']"
          type="primary"
          plain
          @click="handleGenerate"
        >
          生成当月工资表
        </el-button>
        <el-button
          v-if="hasStatus(0)"
          v-hasPermi="['system:hr-payroll:update']"
          type="primary"
          @click="handleSubmit"
        >
          提交核算（送财务复核）
        </el-button>
        <el-button
          v-if="hasStatus(1)"
          v-hasPermi="['system:hr-payroll:review']"
          type="success"
          @click="handleReview(true)"
        >
          复核通过
        </el-button>
        <el-button
          v-if="hasStatus(1)"
          v-hasPermi="['system:hr-payroll:review']"
          type="warning"
          plain
          @click="handleReview(false)"
        >
          驳回重算
        </el-button>
        <el-button
          v-if="hasStatus(2)"
          v-hasPermi="['system:hr-payroll:pay']"
          type="success"
          @click="handlePay"
        >
          确认发放
        </el-button>
      </div>
    </div>

    <!-- 工资表 -->
    <el-table v-loading="loading" :data="list" class="mt-12px" show-summary>
      <el-table-column label="姓名" prop="nickname" width="90" fixed="left" />
      <el-table-column label="部门" prop="deptName" width="110" />
      <el-table-column label="职务" prop="postName" width="110" />
      <el-table-column label="基本工资" prop="baseSalary" width="100" align="right" />
      <el-table-column label="岗位津贴" prop="postAllowance" width="100" align="right" />
      <el-table-column label="加班费" prop="overtimePay" width="100" align="right" />
      <el-table-column label="考勤扣款" prop="attendanceDeduction" width="100" align="right" />
      <el-table-column label="应发工资" prop="grossSalary" width="110" align="right" />
      <el-table-column label="社保扣款" prop="socialInsurance" width="100" align="right" />
      <el-table-column label="个税" prop="incomeTax" width="90" align="right" />
      <el-table-column label="实发工资" prop="netSalary" width="110" align="right">
        <template #default="{ row }">
          <span class="font-600 text-#1f2733">{{ row.netSalary }}</span>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="110" align="center">
        <template #default="{ row }">
          <el-tag :type="statusTagType(row.status)">{{ statusName(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="发放时间" prop="payTime" width="150" align="center" />
      <el-table-column label="备注" prop="remark" min-width="120" show-overflow-tooltip />
      <el-table-column label="操作" width="90" align="center" fixed="right">
        <template #default="{ row }">
          <el-button
            v-if="row.status === 0"
            v-hasPermi="['system:hr-payroll:update']"
            link
            type="primary"
            @click="openEdit(row)"
          >
            编辑
          </el-button>
          <span v-else class="text-#c0c4cc">-</span>
        </template>
      </el-table-column>
    </el-table>
  </ContentWrap>

  <!-- 编辑弹窗（仅草稿） -->
  <el-dialog v-model="editVisible" title="编辑工资项" width="480px">
    <el-form :model="editForm" label-width="90px">
      <el-form-item label="员工">
        <span>{{ editRow?.nickname }}（{{ editRow?.deptName }} / {{ editRow?.postName }}）</span>
      </el-form-item>
      <el-form-item label="基本工资">
        <el-input-number v-model="editForm.baseSalary" :min="0" :precision="2" />
      </el-form-item>
      <el-form-item label="岗位津贴">
        <el-input-number v-model="editForm.postAllowance" :min="0" :precision="2" />
      </el-form-item>
      <el-form-item label="加班费">
        <el-input-number v-model="editForm.overtimePay" :min="0" :precision="2" />
      </el-form-item>
      <el-form-item label="考勤扣款">
        <el-input-number v-model="editForm.attendanceDeduction" :min="0" :precision="2" />
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="editForm.remark" type="textarea" :rows="2" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="editVisible = false">取消</el-button>
      <el-button type="primary" @click="saveEdit">保存</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts" setup>
import { HrPayrollApi, HrPayrollVO } from '@/api/system/payroll'

defineOptions({ name: 'HrPayroll' })

const message = useMessage()

const monthPick = ref(new Date().toISOString().slice(0, 7)) // 默认当月
const month = computed(() => String(monthPick.value))
const loading = ref(false)
const list = ref<HrPayrollVO[]>([])
const statusSummary = ref<Record<string, number>>({})

/** 某状态当月是否存在记录（用于按钮显隐） */
const hasStatus = (status: number) => {
  return list.value.some((row) => row.status === status)
}

const statusName = (s: number) =>
  ({ 0: '草稿', 1: '待财务复核', 2: '待发放', 3: '已发放' })[s] || '未知'
const statusTagType = (s: number): 'info' | 'warning' | 'primary' | 'success' =>
  (({ 0: 'info', 1: 'warning', 2: 'primary', 3: 'success' }) as const)[s] || 'info'

/** 加载当月工资表与状态汇总 */
const reload = async () => {
  loading.value = true
  try {
    list.value = await HrPayrollApi.getPage(month.value)
    statusSummary.value = await HrPayrollApi.getStatusSummary(month.value)
  } finally {
    loading.value = false
  }
}

/** 生成当月工资表草稿 */
const handleGenerate = async () => {
  await message.confirm(`确认为 ${month.value} 的全部在职员工生成工资表草稿？`)
  await HrPayrollApi.generateMonth(month.value)
  message.success('生成成功')
  await reload()
}

/** 提交核算 */
const handleSubmit = async () => {
  await message.confirm(`确认将 ${month.value} 工资表提交财务复核？提交后人事不可再编辑。`)
  await HrPayrollApi.submitMonth(month.value)
  message.success('已提交财务复核')
  await reload()
}

/** 财务复核 */
const handleReview = async (pass: boolean) => {
  await message.confirm(
    pass ? `确认复核通过 ${month.value} 工资表？` : `确认驳回 ${month.value} 工资表回草稿？`
  )
  await HrPayrollApi.reviewMonth(month.value, pass)
  message.success(pass ? '复核通过，待发放' : '已驳回至草稿')
  await reload()
}

/** 确认发放 */
const handlePay = async () => {
  await message.confirm(`确认发放 ${month.value} 工资？发放后不可撤销。`)
  await HrPayrollApi.payMonth(month.value)
  message.success('发放完成')
  await reload()
}

// ===== 编辑草稿 =====
const editVisible = ref(false)
const editRow = ref<HrPayrollVO>()
const editForm = ref({
  id: 0,
  baseSalary: 0,
  postAllowance: 0,
  overtimePay: 0,
  attendanceDeduction: 0,
  remark: ''
})

const openEdit = (row: HrPayrollVO) => {
  editRow.value = row
  editForm.value = {
    id: row.id,
    baseSalary: row.baseSalary,
    postAllowance: row.postAllowance,
    overtimePay: row.overtimePay,
    attendanceDeduction: row.attendanceDeduction,
    remark: row.remark || ''
  }
  editVisible.value = true
}

const saveEdit = async () => {
  await HrPayrollApi.updatePayroll(editForm.value)
  message.success('保存成功')
  editVisible.value = false
  await reload()
}

/** 初始化加载 */
onMounted(() => {
  reload()
})
</script>

<!-- 平台定制 · 第④项 MRP 运算页
  规格 4.5：选订单范围 → 执行运算 → 结果分「请购建议 / 工单建议」两表展示，
  每行可见 毛需求 / 可用 / 在途 / 净需求 四列算式 → 建议量可编辑 → 作废；
  建议列表页（views/erp/mrp/suggestion/index.vue）支持按批次 / 状态筛选。

  契约（后端 OpenAPI /v3/api-docs/erp）：
  - POST /erp/mrp/run/generate      执行运算
  - GET  /erp/mrp/run/page          运算批次分页
  - GET  /erp/mrp/suggestion/page   建议分页（runId / suggestionType / status / itemCode）
  - PUT  /erp/mrp/suggestion/update-count、/erp/mrp/suggestion/void?id=

  说明：后端未提供「建议转正式单」接口，故本页不放该按钮（转正单能力待后端阶段 C 交付）。
  菜单：走后端菜单配置；菜单行未确认前以直达 URL /erp/mrp/run 验收（DEV 临时静态路由）。
-->
<template>
  <ContentWrap>
    <div class="mb-10px text-16px font-600">MRP 运算</div>
    <el-form :model="generateForm" label-width="96px">
      <el-form-item label="订单范围">
        <el-input
          v-model="generateForm.orderNosText"
          type="textarea"
          :rows="2"
          placeholder="填销售订单号，多个用逗号或换行分隔；留空表示全部已审核未关闭订单"
          class="!w-100%"
        />
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="generateForm.remark" placeholder="选填" class="!w-480px" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="generating" @click="handleGenerate" v-hasPermi="['erp:mrp:generate']">
          <Icon icon="ep:video-play" class="mr-5px" /> 执行运算
        </el-button>
        <el-button @click="loadRuns">
          <Icon icon="ep:refresh" class="mr-5px" /> 刷新批次
        </el-button>
      </el-form-item>
    </el-form>
    <el-alert
      v-if="lastGenerateResult"
      type="success"
      :closable="true"
      show-icon
      :title="`运算完成：${lastGenerateResult.no}（建议 ${lastGenerateResult.suggestionCount} 条，请购 ${lastGenerateResult.purchaseCount}，工单 ${lastGenerateResult.workOrderCount}）`"
    />
  </ContentWrap>

  <ContentWrap>
    <div class="mb-10px text-16px font-600">运算批次</div>
    <el-table
      v-loading="runLoading"
      :data="runList"
      :stripe="true"
      highlight-current-row
      @current-change="handleRunChange"
    >
      <el-table-column label="运算单号" align="center" prop="no" min-width="180" />
      <el-table-column label="状态" align="center" width="110">
        <template #default="scope">
          <el-tag :type="scope.row.status === 2 ? 'info' : 'success'">
            {{ MRP_RUN_STATUS_LABELS[scope.row.status] ?? scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="需求范围" align="center" prop="demandScope" min-width="220" />
      <el-table-column label="运算时间" align="center" width="170">
        <template #default="scope">
          {{ scope.row.runTime ? formatDate(scope.row.runTime) : '-' }}
        </template>
      </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" min-width="160" />
    </el-table>
    <Pagination
      :total="runTotal"
      v-model:page="runQueryParams.pageNo"
      v-model:limit="runQueryParams.pageSize"
      @pagination="loadRuns"
    />
  </ContentWrap>

  <ContentWrap>
    <div class="mb-10px flex items-center justify-between">
      <span class="text-16px font-600">
        建议明细
        <span v-if="currentRun" class="text-14px text-gray-500">
          · 批次 {{ currentRun.no }}
        </span>
      </span>
      <el-select
        v-model="suggestionStatus"
        clearable
        placeholder="按状态筛选"
        class="!w-160px"
        @change="loadSuggestions"
      >
        <el-option
          v-for="(label, value) in MRP_SUGGESTION_STATUS_LABELS"
          :key="value"
          :label="label"
          :value="Number(value)"
        />
      </el-select>
    </div>
    <el-tabs v-model="activeType" @tab-change="loadSuggestions">
      <el-tab-pane
        v-for="(label, value) in MRP_SUGGESTION_TYPE_LABELS"
        :key="value"
        :label="label"
        :name="String(value)"
      />
    </el-tabs>
    <el-table v-loading="suggestionLoading" :data="suggestionList" :stripe="true">
      <el-table-column label="物料编码" align="center" prop="itemCode" min-width="150" />
      <el-table-column label="毛需求" align="center" prop="grossCount" width="100" />
      <el-table-column label="可用" align="center" prop="stockAvailable" width="100" />
      <el-table-column label="在途" align="center" prop="transitCount" width="100" />
      <el-table-column label="净需求" align="center" width="160">
        <template #default="scope">
          <span class="font-600">{{ scope.row.netCount }}</span>
          <span class="ml-6px text-12px text-gray-500">
            = {{ scope.row.grossCount }} - {{ scope.row.stockAvailable }} - {{ scope.row.transitCount }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="建议量" align="center" width="180">
        <template #default="scope">
          <el-input-number
            v-model="scope.row.suggestCount"
            :min="0"
            :precision="2"
            :step="1"
            :disabled="scope.row.status === 2"
            controls-position="right"
            class="!w-130px"
          />
        </template>
      </el-table-column>
      <el-table-column label="需求来源" align="center" prop="sourceOrderNos" min-width="200" />
      <el-table-column label="状态" align="center" width="110">
        <template #default="scope">
          <el-tag :type="scope.row.status === 2 ? 'info' : scope.row.status === 1 ? 'success' : 'warning'">
            {{ MRP_SUGGESTION_STATUS_LABELS[scope.row.status] ?? scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="正式单号" align="center" prop="bizNo" min-width="150">
        <template #default="scope">{{ scope.row.bizNo || '-' }}</template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="250">
        <template #default="scope">
          <el-button link type="primary" :disabled="scope.row.status !== 0" @click="handleSaveCount(scope.row)" v-hasPermi="['erp:mrp:update']">
            保存建议量
          </el-button>
          <el-button
            link
            type="success"
            v-hasPermi="['erp:mrp:convert']"
            :disabled="scope.row.status !== 0"
            @click="convertRef.open(scope.row)"
          >
            转正式单
          </el-button>
          <el-button link type="danger" :disabled="scope.row.status === 2" @click="handleVoid(scope.row)" v-hasPermi="['erp:mrp:update']">
            作废
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      :total="suggestionTotal"
      v-model:page="suggestionQueryParams.pageNo"
      v-model:limit="suggestionQueryParams.pageSize"
      @pagination="loadSuggestions"
    />
  </ContentWrap>

  <!-- 建议转正式单：请购→采购订单草稿；工单→生产工单（回显 biz_no） -->
  <MrpSuggestionConvertDialog ref="convertRef" @success="loadSuggestions" />
</template>

<script setup lang="ts">
import {
  MRP_RUN_STATUS_LABELS,
  MRP_SUGGESTION_STATUS_LABELS,
  MRP_SUGGESTION_TYPE_LABELS,
  MrpApi,
  MrpGenerateRespVO,
  MrpRunVO
} from '@/api/erp/mrp'
import { formatDate } from '@/utils/formatTime'
import MrpSuggestionConvertDialog from '@/views/erp/mrp/components/MrpSuggestionConvertDialog.vue'

defineOptions({ name: 'ErpMrpRun' })

const message = useMessage()
const convertRef = ref()

/** ===== 执行运算 ===== */
const generating = ref(false)
const generateForm = reactive({ orderNosText: '', remark: '' })
const lastGenerateResult = ref<MrpGenerateRespVO | null>(null)

const handleGenerate = async () => {
  const orderNos = generateForm.orderNosText
    .split(/[\s,，;；]+/)
    .map((item) => item.trim())
    .filter((item) => !!item)
  generating.value = true
  try {
    const result = await MrpApi.generate({ orderNos, remark: generateForm.remark || undefined })
    lastGenerateResult.value = result
    message.success('运算完成')
    // 运算后刷新批次并自动定位到新批次
    await loadRuns()
    if (result?.runId) {
      const run = runList.value.find((item) => item.id === result.runId)
      if (run) {
        handleRunChange(run)
      }
    }
  } finally {
    generating.value = false
  }
}

/** ===== 运算批次 ===== */
const runLoading = ref(false)
const runList = ref<MrpRunVO[]>([])
const runTotal = ref(0)
const runQueryParams = reactive({ pageNo: 1, pageSize: 10 })
const currentRun = ref<MrpRunVO | null>(null)

const loadRuns = async () => {
  runLoading.value = true
  try {
    const data = await MrpApi.getRunPage(runQueryParams)
    runList.value = data.list
    runTotal.value = data.total
  } finally {
    runLoading.value = false
  }
}

const handleRunChange = (row: MrpRunVO | null) => {
  if (!row) {
    return
  }
  currentRun.value = row
  suggestionQueryParams.pageNo = 1
  loadSuggestions()
}

/** ===== 建议明细 ===== */
const suggestionLoading = ref(false)
const suggestionList = ref<any[]>([])
const suggestionTotal = ref(0)
const activeType = ref('1')
const suggestionStatus = ref<number | undefined>(undefined)
const suggestionQueryParams = reactive({ pageNo: 1, pageSize: 10 })

const loadSuggestions = async () => {
  if (!currentRun.value) {
    suggestionList.value = []
    suggestionTotal.value = 0
    return
  }
  suggestionLoading.value = true
  try {
    const data = await MrpApi.getSuggestionPage({
      ...suggestionQueryParams,
      runId: currentRun.value.id,
      suggestionType: Number(activeType.value),
      status: suggestionStatus.value
    })
    suggestionList.value = data.list
    suggestionTotal.value = data.total
  } finally {
    suggestionLoading.value = false
  }
}

const handleSaveCount = async (row: any) => {
  await MrpApi.updateSuggestionCount({ id: row.id, suggestCount: row.suggestCount })
  message.success('建议量已保存')
  await loadSuggestions()
}

const handleVoid = async (row: any) => {
  await message.confirm(`确认作废物料「${row.itemCode}」的建议吗？`)
  await MrpApi.voidSuggestion(row.id)
  message.success('已作废')
  await loadSuggestions()
}

/** 初始化 */
onMounted(async () => {
  await loadRuns()
  // 默认选中第一条批次，避免空态
  if (runList.value.length > 0) {
    handleRunChange(runList.value[0])
  }
})
</script>

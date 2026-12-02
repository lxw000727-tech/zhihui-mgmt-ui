<!-- 拓普定制 · 第④项 MRP 建议列表页
  支持按「运算批次 / 状态 / 物料编码 / 建议类型」筛选，建议量可直接编辑保存，可作废。
  契约：GET /erp/mrp/suggestion/page（runId / suggestionType / status / itemCode）
       PUT /erp/mrp/suggestion/update-count、/erp/mrp/suggestion/void?id=
-->
<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="80px">
      <el-form-item label="运算批次" prop="runId">
        <el-select
          v-model="queryParams.runId"
          clearable
          filterable
          placeholder="请选择运算批次"
          class="!w-260px"
        >
          <el-option
            v-for="item in runOptions"
            :key="item.id"
            :label="`${item.no}（${MRP_RUN_STATUS_LABELS[item.status] ?? item.status}）`"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="建议类型" prop="suggestionType">
        <el-select
          v-model="queryParams.suggestionType"
          clearable
          placeholder="请选择建议类型"
          class="!w-160px"
        >
          <el-option
            v-for="(label, value) in MRP_SUGGESTION_TYPE_LABELS"
            :key="value"
            :label="label"
            :value="Number(value)"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          clearable
          placeholder="请选择状态"
          class="!w-160px"
        >
          <el-option
            v-for="(label, value) in MRP_SUGGESTION_STATUS_LABELS"
            :key="value"
            :label="label"
            :value="Number(value)"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="物料编码" prop="itemCode">
        <el-input
          v-model="queryParams.itemCode"
          clearable
          placeholder="请输入物料编码"
          class="!w-200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="运算批次" align="center" prop="runId" width="110" />
      <el-table-column label="类型" align="center" width="110">
        <template #default="scope">
          {{ MRP_SUGGESTION_TYPE_LABELS[scope.row.suggestionType] ?? scope.row.suggestionType }}
        </template>
      </el-table-column>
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
      <el-table-column label="操作" align="center" width="200" fixed="right">
        <template #default="scope">
          <el-button link type="primary" :disabled="scope.row.status !== 0" @click="handleSaveCount(scope.row)" v-hasPermi="['erp:mrp:update']">
            保存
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
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <MrpSuggestionConvertDialog ref="convertRef" @success="getList" />
</template>

<script setup lang="ts">
import {
  MRP_RUN_STATUS_LABELS,
  MRP_SUGGESTION_STATUS_LABELS,
  MRP_SUGGESTION_TYPE_LABELS,
  MrpApi,
  MrpRunVO
} from '@/api/erp/mrp'
import MrpSuggestionConvertDialog from '@/views/erp/mrp/components/MrpSuggestionConvertDialog.vue'

defineOptions({ name: 'ErpMrpSuggestion' })

const message = useMessage()
const convertRef = ref()

const loading = ref(false)
const list = ref<any[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  runId: undefined as number | undefined,
  suggestionType: undefined as number | undefined,
  status: undefined as number | undefined,
  itemCode: undefined as string | undefined
})

/** 批次下拉（取前 100 条，供筛选使用） */
const runOptions = ref<MrpRunVO[]>([])
const loadRunOptions = async () => {
  const data = await MrpApi.getRunPage({ pageNo: 1, pageSize: 100 })
  runOptions.value = data.list
}

const getList = async () => {
  loading.value = true
  try {
    const data = await MrpApi.getSuggestionPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryParams.runId = undefined
  queryParams.suggestionType = undefined
  queryParams.status = undefined
  queryParams.itemCode = undefined
  handleQuery()
}

const handleSaveCount = async (row: any) => {
  await MrpApi.updateSuggestionCount({ id: row.id, suggestCount: row.suggestCount })
  message.success('建议量已保存')
  await getList()
}

const handleVoid = async (row: any) => {
  await message.confirm(`确认作废物料「${row.itemCode}」的建议吗？`)
  await MrpApi.voidSuggestion(row.id)
  message.success('已作废')
  await getList()
}

onMounted(async () => {
  await Promise.all([loadRunOptions(), getList()])
})
</script>

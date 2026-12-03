<template>
  <doc-alert title="AI 知识库" url="https://doc.iocoder.cn/ai/knowledge/" />

  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="95px"
    >
      <el-form-item label="知识库名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入知识库名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="是否启用" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择是否启用"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="创建时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-220px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['ai:knowledge:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="编号" align="center" prop="id" />
      <el-table-column label="知识库名称" align="center" prop="name">
        <template #default="scope">
          <el-link type="primary" @click="openPreview(scope.row)">{{ scope.row.name }}</el-link>
        </template>
      </el-table-column>
      <el-table-column label="知识库描述" align="center" prop="description" />
      <el-table-column label="向量化模型" align="center" prop="embeddingModel" />
      <el-table-column label="是否启用" align="center" prop="status">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column label="操作" align="center" min-width="120px">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['ai:knowledge:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="primary"
            @click="handleDocument(scope.row.id)"
            v-hasPermi="['ai:knowledge:query']"
          >
            文档
          </el-button>
          <el-button
            link
            type="primary"
            @click="handleRetrieval(scope.row.id)"
            v-hasPermi="['ai:knowledge:query']"
          >
            召回测试
          </el-button>
          <el-button
            link
            type="primary"
            @click="openPreview(scope.row)"
            v-hasPermi="['ai:knowledge:query']"
          >
            预览
          </el-button>
          <el-button
            link
            :type="scope.row.status === 0 ? 'warning' : 'success'"
            @click="handleToggleStatus(scope.row)"
            v-hasPermi="['ai:knowledge:update']"
          >
            {{ scope.row.status === 0 ? '停用' : '启用' }}
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['ai:knowledge:delete']"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <KnowledgeForm ref="formRef" @success="getList" />

  <!-- 悬浮预览窗：知识库详情与文档一览 -->
  <el-drawer v-model="previewVisible" :title="previewKB?.name" size="55%">
    <div v-loading="previewLoading">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="知识库描述" :span="2">
          {{ previewKB?.description || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="是否启用">
          <el-tag :type="previewKB?.status === 0 ? 'success' : 'info'">
            {{ previewKB?.status === 0 ? '启用' : '停用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="召回 topK">{{ previewKB?.topK }}</el-descriptions-item>
        <el-descriptions-item label="相似度阈值">
          {{ previewKB?.similarityThreshold }}
        </el-descriptions-item>
        <el-descriptions-item label="向量化模型" :span="2">
          {{ previewKB?.embeddingModel || '-' }}
        </el-descriptions-item>
      </el-descriptions>

      <div class="mt-14px mb-8px font-600">知识文档（{{ previewDocs.length }}）</div>
      <el-table :data="previewDocs" size="small" max-height="360" border>
        <el-table-column label="文档名称" prop="name" min-width="170" show-overflow-tooltip />
        <el-table-column label="字符数" prop="contentLength" width="90" align="right" />
        <el-table-column label="Token 数" prop="tokens" width="90" align="right" />
        <el-table-column label="召回次数" prop="retrievalCount" width="90" align="right" />
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'success' : 'info'" size="small">
              {{ row.status === 0 ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <div class="mt-14px text-right">
        <el-button type="primary" plain @click="handleDocument(previewKB?.id)">
          <Icon icon="ep:document" class="mr-4px" /> 进入文档管理
        </el-button>
        <el-button @click="handleRetrieval(previewKB?.id)">
          <Icon icon="ep:search" class="mr-4px" /> 召回测试
        </el-button>
      </div>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { KnowledgeApi, KnowledgeVO } from '@/api/ai/knowledge/knowledge'
import { KnowledgeDocumentApi } from '@/api/ai/knowledge/document'
import KnowledgeForm from './KnowledgeForm.vue'
import { useRouter } from 'vue-router'

/** AI 知识库列表 */
defineOptions({ name: 'Knowledge' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<KnowledgeVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined,
  status: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await KnowledgeApi.getKnowledgePage(queryParams)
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
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await KnowledgeApi.deleteKnowledge(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 文档按钮操作 */
const router = useRouter()
const handleDocument = (id?: number) => {
  if (!id) return
  router.push({
    name: 'AiKnowledgeDocument',
    query: { knowledgeId: id }
  })
}

/** 跳转到文档召回测试页面 */
const handleRetrieval = (id?: number) => {
  if (!id) return
  router.push({
    name: 'AiKnowledgeRetrieval',
    query: { id }
  })
}

// ===== 悬浮预览窗：知识库详情 + 文档一览 =====
const previewVisible = ref(false)
const previewLoading = ref(false)
const previewKB = ref<KnowledgeVO>()
const previewDocs = ref<any[]>([])

/** 打开预览抽屉并加载该知识库的文档列表 */
const openPreview = async (row: KnowledgeVO) => {
  previewKB.value = row
  previewVisible.value = true
  previewLoading.value = true
  try {
    const data = await KnowledgeDocumentApi.getKnowledgeDocumentPage({
      knowledgeId: row.id,
      pageNo: 1,
      pageSize: 100
    })
    previewDocs.value = data.list || []
  } finally {
    previewLoading.value = false
  }
}

/** 启用/停用知识库（切换 COMMON_STATUS） */
const handleToggleStatus = async (row: KnowledgeVO) => {
  const target = row.status === 0 ? 1 : 0
  await message.confirm(`确认${target === 1 ? '停用' : '启用'}知识库「${row.name}」？`)
  const detail = await KnowledgeApi.getKnowledge(row.id)
  await KnowledgeApi.updateKnowledge({ ...detail, status: target })
  message.success(target === 1 ? '已停用' : '已启用')
  await getList()
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>

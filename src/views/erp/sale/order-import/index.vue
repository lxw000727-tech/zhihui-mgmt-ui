<template>
  <ContentWrap>
    <div class="mb-15px flex items-center gap-12px">
      <el-upload
        :show-file-list="false"
        :auto-upload="false"
        :on-change="handleFileChange"
        accept=".xlsx,.xls"
      >
        <el-button type="primary" :loading="uploading">
          <Icon icon="ep:upload" class="mr-5px" />上传订单文件
        </el-button>
      </el-upload>
      <el-button @click="handleDownloadTemplate">
        <Icon icon="ep:download" class="mr-5px" />下载模板
      </el-button>
      <el-button @click="getList">
        <Icon icon="ep:refresh" class="mr-5px" />刷新
      </el-button>
      <span class="text-13px text-[var(--el-text-color-secondary)]">
        模板列：客户名称 / 产品名称 / 数量 / 单价 / 备注；同一文件重复上传不会重复建单
      </span>
    </div>

    <el-table v-loading="loading" :data="list" row-key="id" stripe>
      <el-table-column label="任务编号" prop="id" width="90" />
      <el-table-column label="文件名" prop="fileName" min-width="200" show-overflow-tooltip />
      <el-table-column label="状态" width="110" align="center">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status)" size="small">{{ statusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="总行数" prop="totalRows" width="90" align="right" />
      <el-table-column label="成功" prop="successRows" width="80" align="right" />
      <el-table-column label="失败" prop="failedRows" width="80" align="right" />
      <el-table-column label="创建时间" prop="createTime" width="170" :formatter="dateFormatter" />
      <el-table-column label="操作" width="230" fixed="right" align="center">
        <template #default="{ row }">
          <el-button type="primary" link @click="showRows(row)">行结果</el-button>
          <el-button
            type="primary"
            link
            :disabled="row.status === 'TODO' || row.status === 'PROCESSING'"
            @click="downloadResult(row)"
          >
            下载结果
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

  <el-dialog v-model="rowsVisible" :title="`任务 ${currentTask?.id} 行级结果`" width="900px">
    <el-table :data="rows" max-height="480" stripe>
      <el-table-column label="行号" prop="rowNo" width="70" />
      <el-table-column label="结果" width="80">
        <template #default="{ row }">
          <el-tag :type="row.status === 'DONE' ? 'success' : 'danger'" size="small">
            {{ row.status === 'DONE' ? '成功' : '失败' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="客户" prop="customerName" min-width="120" />
      <el-table-column label="产品" prop="productName" min-width="150" />
      <el-table-column label="数量" prop="quantity" width="80" />
      <el-table-column label="单价" prop="price" width="80" />
      <el-table-column label="订单号" prop="orderId" width="100" />
      <el-table-column label="错误码" prop="errorCode" width="110" />
      <el-table-column label="失败原因" prop="errorMsg" min-width="200" show-overflow-tooltip />
    </el-table>
  </el-dialog>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import {
  downloadSaleOrderImportResult,
  downloadSaleOrderImportTemplate,
  getSaleOrderImportRows,
  getSaleOrderImportTaskPage,
  IMPORT_STATUS_OPTIONS,
  uploadSaleOrderImport,
  type SaleOrderImportRowVO,
  type SaleOrderImportTaskVO
} from '@/api/erp/sale/order-import'

defineOptions({ name: 'ErpSaleOrderImport' })

const message = useMessage()
const loading = ref(false)
const uploading = ref(false)
const list = ref<SaleOrderImportTaskVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 20 })

const rowsVisible = ref(false)
const rows = ref<SaleOrderImportRowVO[]>([])
const currentTask = ref<SaleOrderImportTaskVO>()

const getList = async () => {
  loading.value = true
  try {
    const data = await getSaleOrderImportTaskPage(queryParams)
    list.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const handleFileChange = async (file: any) => {
  if (!file?.raw) return
  uploading.value = true
  try {
    const taskId = await uploadSaleOrderImport(file.raw)
    message.success(`已创建导入任务 ${taskId}，正在后台处理`)
    await getList()
    // 轮询两次让状态尽快可见（真正的完成由后端异步推进）
    setTimeout(getList, 2000)
    setTimeout(getList, 5000)
  } catch (e) {
    message.error('上传失败，请检查文件格式')
  } finally {
    uploading.value = false
  }
}

const handleDownloadTemplate = () => {
  downloadSaleOrderImportTemplate()
}

const showRows = async (row: SaleOrderImportTaskVO) => {
  currentTask.value = row
  rows.value = await getSaleOrderImportRows(row.id)
  rowsVisible.value = true
}

const downloadResult = async (row: SaleOrderImportTaskVO) => {
  const data = await downloadSaleOrderImportResult(row.id)
  const blob = new Blob([data as any], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `订单导入结果-${row.id}.xlsx`
  link.click()
  window.URL.revokeObjectURL(url)
}

const statusLabel = (status: string) =>
  IMPORT_STATUS_OPTIONS.find((item) => item.value === status)?.label ?? status
const statusTag = (status: string) =>
  IMPORT_STATUS_OPTIONS.find((item) => item.value === status)?.tag ?? 'info'

onMounted(getList)
</script>
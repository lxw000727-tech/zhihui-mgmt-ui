<!-- 拓普定制 · ERP 通用单据打印预览
  采购订单 / 其它出库单 / 其它入库单 / 销售发运单共用；
  打印口径与销售订单 L148 一致：thead 跨页重复、tfoot 只在末页、tr 不跨页截断、A4 12mm。
-->
<template>
  <Dialog v-model="dialogVisible" title="打印预览" width="900px" append-to-body>
    <div class="erp-print-sheet">
      <table class="erp-print-table">
        <thead>
          <tr class="erp-print-title-row">
            <th :colspan="columnCount">
              <div class="erp-print-head">
                <div class="erp-print-company">平湖拓普特种织物有限公司</div>
                <div class="erp-print-title">{{ payload?.title || '业务单据' }}</div>
              </div>
              <div class="erp-print-meta">
                <div
                  v-for="(item, index) in payload?.meta || []"
                  :key="index"
                  class="erp-print-meta__item"
                >
                  {{ item.label }}：{{ item.value || '-' }}
                </div>
              </div>
            </th>
          </tr>
          <tr>
            <th style="width: 48px">序号</th>
            <th>物料名称</th>
            <th style="width: 90px">数量</th>
            <th v-if="showAmount" style="width: 100px">单价</th>
            <th v-if="showAmount" style="width: 110px">金额</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in payload?.items || []" :key="index">
            <td class="is-center">{{ index + 1 }}</td>
            <td>{{ item.name || '-' }}</td>
            <td class="is-right">{{ formatCount(item.count) }}</td>
            <td v-if="showAmount" class="is-right">{{ formatMoney(item.price) }}</td>
            <td v-if="showAmount" class="is-right">{{ formatMoney(item.amount) }}</td>
          </tr>
          <tr v-if="!payload?.items?.length">
            <td :colspan="columnCount" class="is-center">暂无明细</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td colspan="2" class="is-right">合计</td>
            <td class="is-right">{{ formatCount(totalCount) }}</td>
            <td v-if="showAmount"></td>
            <td v-if="showAmount" class="is-right">{{ formatMoney(payload?.totalAmount) }}</td>
          </tr>
        </tfoot>
      </table>
      <div class="erp-print-remark">备注：{{ payload?.remark || '-' }}</div>
      <div class="erp-print-sign">
        <span>制单：{{ payload?.creator || '-' }}</span>
        <span>打印时间：{{ printedAt }}</span>
      </div>
    </div>
    <template #footer>
      <el-button type="primary" @click="handlePrint">打 印</el-button>
      <el-button @click="dialogVisible = false">关 闭</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { erpPriceInputFormatter } from '@/utils'
import { formatDate } from '@/utils/formatTime'

defineOptions({ name: 'ErpDocumentPrintDialog' })

interface ErpPrintMeta {
  label: string
  value?: string | number | null
}

interface ErpPrintItem {
  name?: string
  count?: number | string | null
  price?: number | string | null
  amount?: number | string | null
}

interface ErpPrintPayload {
  title: string
  meta: ErpPrintMeta[]
  items: ErpPrintItem[]
  totalCount?: number | string | null
  totalAmount?: number | string | null
  showAmount?: boolean
  remark?: string | null
  creator?: string | null
}

const dialogVisible = ref(false)
const payload = ref<ErpPrintPayload>()
const printedAt = ref('')
const showAmount = computed(() => payload.value?.showAmount !== false)
const columnCount = computed(() => (showAmount.value ? 5 : 3))
const totalCount = computed(() => {
  if (payload.value?.totalCount != null) {
    return Number(payload.value.totalCount)
  }
  return (payload.value?.items || []).reduce((sum, item) => sum + Number(item.count || 0), 0)
})

const formatCount = (value?: number | string | null) =>
  Number(value || 0).toLocaleString('zh-CN', { maximumFractionDigits: 3 })
const formatMoney = (value?: number | string | null) =>
  `${erpPriceInputFormatter(Number(value || 0))}`

const open = (data: ErpPrintPayload) => {
  payload.value = data
  printedAt.value = formatDate(new Date(), 'YYYY-MM-DD HH:mm')
  dialogVisible.value = true
}
defineExpose({ open })

const handlePrint = () => window.print()
</script>

<style lang="scss" scoped>
.erp-print-sheet {
  padding: 8px 12px 16px;
  font-family: var(--ap-font-family);
  color: #000;
  background: #fff;
  box-sizing: border-box;
}

.erp-print-head {
  margin-bottom: 14px;
  text-align: center;
}

.erp-print-company {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 1px;
}

.erp-print-title {
  margin-top: 6px;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 4px;
}

.erp-print-meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px 24px;
  margin-bottom: 10px;
  font-size: 13px;
}

.erp-print-table {
  width: 100%;
  font-size: 12.5px;
  border-collapse: collapse;

  th,
  td {
    padding: 6px 8px;
    vertical-align: middle;
    border: 1px solid #000;
  }

  th {
    font-weight: 600;
    text-align: center;
  }

  .erp-print-title-row th {
    padding: 0 0 10px;
    font-weight: 400;
    text-align: left;
    border: none;
  }

  .is-center {
    text-align: center;
  }

  .is-right {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
}

.erp-print-remark {
  min-height: 22px;
  margin-top: 10px;
  font-size: 12.5px;
  line-height: 1.6;
  overflow-wrap: break-word;
}

.erp-print-sign {
  display: flex;
  justify-content: space-between;
  margin-top: 18px;
  font-size: 12px;
}
</style>

<style lang="scss">
@media print {
  @page {
    margin: 12mm;
    size: a4 portrait;
  }

  html,
  body {
    height: auto !important;
    min-height: 0 !important;
    overflow: visible !important;
    background: #fff !important;
  }

  body > *:not(.el-overlay) {
    display: none !important;
  }

  .el-overlay {
    display: none !important;
  }

  .el-overlay:has(.erp-print-sheet) {
    position: static !important;
    display: block !important;
    height: auto !important;
    padding: 0 !important;
    margin: 0 !important;
    overflow: visible !important;
    background: transparent !important;
  }

  .el-overlay-dialog,
  .el-dialog,
  .el-dialog__body {
    position: static !important;
    width: auto !important;
    height: auto !important;
    max-width: none !important;
    padding: 0 !important;
    margin: 0 !important;
    overflow: visible !important;
    background: transparent !important;
    transform: none !important;
    box-shadow: none !important;
  }

  .el-dialog__header,
  .el-dialog__footer {
    display: none !important;
  }

  body .com-dialog .el-dialog__body {
    padding: 0 !important;
  }

  .erp-print-sheet {
    position: static;
    width: 100%;
    padding: 0 !important;
    margin: 0 !important;
    background: #fff;
  }

  .erp-print-table {
    break-inside: auto;
  }

  .erp-print-table thead {
    display: table-header-group;
  }

  .erp-print-table tfoot {
    display: table-row-group;
  }

  .erp-print-table tr {
    break-inside: avoid;
  }

  .erp-print-table td {
    overflow-wrap: break-word;
  }
}
</style>

<!-- 拓普定制 · 销售订单打印预览
  独立打印视图：只读复用销售订单详情接口，不修改详情页既有展示与逻辑。
  入口：销售订单详情底部「打印」；支持 A4 纵向，明细多时自然分页。
-->
<template>
  <Dialog v-model="dialogVisible" title="销售订单打印预览" width="900px" append-to-body>
    <div class="sale-print-sheet"><table class="sale-print-table">
        <thead>
          <!-- 公司抬头、订单信息放进 thead：打印分页时与列头一起按页重复 -->
          <tr class="sale-print-title-row">
            <th colspan="5">
              <div class="sale-print-head">
                <div class="sale-print-company">平湖拓普特种织物有限公司</div>
                <div class="sale-print-title">销售订单</div>
              </div>
              <div class="sale-print-meta">
                <div class="sale-print-meta__item">订单单号：{{ order?.no || '-' }}</div>
                <div class="sale-print-meta__item">订单日期：{{ orderDate }}</div>
                <div class="sale-print-meta__item">客户：{{ customerName }}</div>
                <div class="sale-print-meta__item">状态：{{ statusLabel }}</div>
              </div>
            </th>
          </tr>
          <tr>
            <th style="width: 48px">序号</th>
            <th>物料名称</th>
            <th style="width: 90px">数量</th>
            <th style="width: 100px">单价</th>
            <th style="width: 110px">金额</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in order?.items || []" :key="item.id ?? index">
            <td class="is-center">{{ index + 1 }}</td>
            <td>{{ item.productName || item.productBarCode || '-' }}</td>
            <td class="is-right">{{ formatCount(item.count) }}</td>
            <td class="is-right">{{ formatMoney(item.productPrice) }}</td>
            <td class="is-right">{{ formatMoney(lineAmount(item)) }}</td>
          </tr>
          <tr v-if="!order?.items?.length">
            <td colspan="5" class="is-center">暂无明细</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td colspan="2" class="is-right">合计（含税金额）</td>
            <td class="is-right">{{ formatCount(totalCount) }}</td>
            <td></td>
            <td class="is-right">{{ formatMoney(order?.totalPrice) }}</td>
          </tr>
        </tfoot>
      </table>
      <div class="sale-print-remark">备注：{{ order?.remark || '-' }}</div>
      <div class="sale-print-sign">
        <span>制单：{{ order?.creatorName || order?.creator || '-' }}</span>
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
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { formatDate } from '@/utils/formatTime'
import { erpPriceInputFormatter } from '@/utils'
import { SaleOrderApi, SaleOrderVO } from '@/api/erp/sale/order'
import { CustomerApi, CustomerVO } from '@/api/erp/sale/customer'

defineOptions({ name: 'SaleOrderPrintDialog' })

type PrintOrder = SaleOrderVO & {
  customerName?: string
  creatorName?: string
  creator?: string
  createTime?: Date
}

const dialogVisible = ref(false)
const order = ref<PrintOrder>()
const customerList = ref<CustomerVO[]>([])
const printedAt = ref('')

const orderDate = computed(() =>
  order.value?.orderTime ? formatDate(order.value.orderTime, 'YYYY-MM-DD') : '-'
)
const customerName = computed(() => {
  const fromOrder = order.value?.customerName
  if (fromOrder) return fromOrder
  const hit = customerList.value.find((item) => item.id === order.value?.customerId)
  return hit?.name || order.value?.customerId || '-'
})
const statusLabel = computed(() => {
  const hit = getIntDictOptions(DICT_TYPE.ERP_AUDIT_STATUS).find(
    (item) => item.value === order.value?.status
  )
  return hit?.label || order.value?.status || '-'
})
const totalCount = computed(() =>
  (order.value?.items || []).reduce((sum, item) => sum + Number(item.count || 0), 0)
)

/** get 详情不返回行金额时按 数量 × 单价 计算，与详情页明细金额口径一致 */
const lineAmount = (item: SaleOrderVO['items'][number]) =>
  Number(item.totalPrice || 0) > 0 ? Number(item.totalPrice) : Number(item.count || 0) * Number(item.productPrice || 0)

const formatMoney = (value?: number) => `${erpPriceInputFormatter(value ?? 0)}`
const formatCount = (value?: number) =>
  Number(value || 0).toLocaleString('zh-CN', { maximumFractionDigits: 3 })

/** 打开打印预览（复用销售订单详情接口） */
const open = async (id: number) => {
  order.value = undefined
  dialogVisible.value = true
  if (customerList.value.length === 0) {
    customerList.value = await CustomerApi.getCustomerSimpleList()
  }
  order.value = await SaleOrderApi.getSaleOrder(id)
  printedAt.value = formatDate(new Date(), 'YYYY-MM-DD HH:mm')
}
defineExpose({ open })

const handlePrint = () => {
  window.print()
}
</script>

<style lang="scss" scoped>
.sale-print-sheet {
  box-sizing: border-box;
  padding: 8px 12px 16px;
  color: #000;
  font-family: var(--ap-font-family);
  background: #fff;
}

.sale-print-head {
  text-align: center;
  margin-bottom: 14px;
}

.sale-print-company {
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 1px;
}

.sale-print-title {
  margin-top: 6px;
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 4px;
}

.sale-print-meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px 24px;
  margin-bottom: 10px;
  font-size: 13px;
}

.sale-print-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;

  th,
  td {
    border: 1px solid #000;
    padding: 6px 8px;
    vertical-align: middle;
  }

  th {
    font-weight: 600;
    text-align: center;
  }

  .sale-print-title-row th {
    padding: 0 0 10px;
    border: none;
    font-weight: 400;
    text-align: left;
  }

  .is-center {
    text-align: center;
  }

  .is-right {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
}

.sale-print-remark {
  margin-top: 10px;
  min-height: 22px;
  font-size: 12.5px;
  line-height: 1.6;
  word-break: break-word;
}

.sale-print-sign {
  display: flex;
  justify-content: space-between;
  margin-top: 18px;
  font-size: 12px;
}
</style>

<style lang="scss">
@media print {
  @page {
    size: A4 portrait;
    margin: 12mm;
  }

  /* 打印时只保留打印单据：隐藏应用与其余浮层，避免隐藏内容仍占排版空间 */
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

  .el-overlay:has(.sale-print-sheet) {
    display: block !important;
    position: static !important;
    height: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    overflow: visible !important;
    background: transparent !important;
  }

  .el-overlay-dialog,
  .el-dialog,
  .el-dialog__body {
    position: static !important;
    height: auto !important;
    overflow: visible !important;
    transform: none !important;
    margin: 0 !important;
    padding: 0 !important;
    width: auto !important;
    max-width: none !important;
    box-shadow: none !important;
    background: transparent !important;
  }

  .el-dialog__header,
  .el-dialog__footer {
    display: none !important;
  }

  /* Dialog 封装在 .com-dialog 下给 body 加了 15px !important 内边距，这里需同权重覆盖 */
  body .com-dialog .el-dialog__body {
    padding: 0 !important;
  }

  .sale-print-sheet {
    position: static;
    width: 100%;
    padding: 0 !important;
    margin: 0 !important;
    background: #fff;
  }

  .sale-print-table {
    page-break-inside: auto;
  }

  .sale-print-table thead {
    display: table-header-group;
  }

  /* 合计只保留在表格末尾，不按页重复 */
  .sale-print-table tfoot {
    display: table-row-group;
  }

  .sale-print-table tr {
    page-break-inside: avoid;
  }

  .sale-print-table td {
    word-break: break-word;
  }
}
</style>
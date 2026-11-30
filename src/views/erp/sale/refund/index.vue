<!-- 拓普定制 · B4：ERP 销售退款单列表页
  契约：菜单 component = erp/sale/refund/index（C 期由菜单脚本注册；本轮以仅 DEV 的临时静态路由开发）
  权限：erp:sale-refund:create / execute / cancel / update / query（现挂 694 下，C 期改挂新页）
  本轮检索区先用现有页面惯例搭，B2 检索组件正式接入留 D 期
-->
<template>
  <doc-alert title="【销售】销售退货、退款" url="https://doc.iocoder.cn/erp/sale/" />

  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="退款单号" prop="no">
        <el-input
          v-model="queryParams.no"
          placeholder="请输入退款单号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="退货单号" prop="returnNo">
        <el-input
          v-model="queryParams.returnNo"
          placeholder="请输入退货单号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="关联订单" prop="orderNo">
        <el-input
          v-model="queryParams.orderNo"
          placeholder="请输入关联订单"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="退款状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择退款状态"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ERP_SALE_REFUND_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="红冲标记" prop="invoiceRedFlag">
        <el-select
          v-model="queryParams.invoiceRedFlag"
          placeholder="请选择红冲标记"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="(label, value) in InvoiceRedFlagLabels"
            :key="value"
            :label="label"
            :value="Number(value)"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="formRef.open('create')"
          v-hasPermi="['erp:sale-refund:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column min-width="180" label="退款单号" align="center" prop="no" />
      <el-table-column min-width="180" label="退货单号" align="center" prop="returnNo" />
      <el-table-column min-width="180" label="关联订单" align="center" prop="orderNo" />
      <el-table-column label="客户" align="center" prop="customerName" min-width="140" />
      <el-table-column
        label="退款金额"
        align="center"
        prop="refundPrice"
        :formatter="erpPriceTableColumnFormatter"
      />
      <el-table-column label="结算账户" align="center" prop="accountId" min-width="120">
        <template #default="scope">
          {{ accountMap.get(scope.row.accountId) ?? scope.row.accountId }}
        </template>
      </el-table-column>
      <el-table-column label="退款状态" align="center" prop="status" width="110">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ERP_SALE_REFUND_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column label="失败原因" align="center" prop="failReason" min-width="180">
        <template #default="scope">
          <el-tag v-if="isFail(scope.row) && scope.row.failReason" type="danger">
            {{ scope.row.failReason }}
          </el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column label="红冲标记" align="center" prop="invoiceRedFlag" width="100">
        <template #default="scope">
          <el-tag v-if="scope.row.invoiceRedFlag === InvoiceRedFlagEnum.PENDING" type="warning">
            {{ InvoiceRedFlagLabels[scope.row.invoiceRedFlag] }}
          </el-tag>
          <el-tag v-else-if="scope.row.invoiceRedFlag === InvoiceRedFlagEnum.DONE" type="success">
            {{ InvoiceRedFlagLabels[scope.row.invoiceRedFlag] }}
          </el-tag>
          <span v-else>{{ InvoiceRedFlagLabels[scope.row.invoiceRedFlag] ?? '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="退款成功时间"
        align="center"
        prop="refundTime"
        :formatter="dateFormatter"
        width="170px"
      />
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="170px"
      />
      <el-table-column label="操作" align="center" fixed="right" width="180">
        <template #default="{ row }">
          <RowActions :actions="rowActions(row)" />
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

  <!-- 建单弹窗 -->
  <SaleRefundForm ref="formRef" @success="getList" />
  <!-- 详情弹窗 -->
  <SaleRefundDetail ref="detailRef" />
  <!-- 红冲标记弹窗 -->
  <SaleRefundInvoiceRedFlagForm ref="redFlagFormRef" @success="getList" />
</template>

<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { erpPriceTableColumnFormatter } from '@/utils'
import { checkPermi } from '@/utils/permission'
import { RowActions, type RowAction } from '@/components/RowActions'
import { AccountApi, AccountVO } from '@/api/erp/finance/account'
import {
  SaleRefundApi,
  SaleRefundVO,
  SaleRefundStatusEnum,
  SaleRefundInvoiceRedFlagEnum as InvoiceRedFlagEnum
} from '@/api/erp/sale/refund'
import SaleRefundForm from './SaleRefundForm.vue'
import SaleRefundDetail from './SaleRefundDetail.vue'
import SaleRefundInvoiceRedFlagForm from './SaleRefundInvoiceRedFlagForm.vue'

/** ERP 销售退款单 列表 */
defineOptions({ name: 'ErpSaleRefund' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

/** 红冲标记文案（字典未就绪前的页面内文案；接入字典后可移除） */
const InvoiceRedFlagLabels: Record<number, string> = {
  [InvoiceRedFlagEnum.NONE]: '无需红冲',
  [InvoiceRedFlagEnum.PENDING]: '待红冲',
  [InvoiceRedFlagEnum.DONE]: '已红冲'
}

const loading = ref(true) // 列表的加载中
const list = ref<SaleRefundVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  no: undefined,
  returnNo: undefined,
  orderNo: undefined,
  status: undefined,
  invoiceRedFlag: undefined
})
const queryFormRef = ref() // 搜索的表单
const accountMap = ref<Map<number, string>>(new Map()) // 结算账户 id -> 名称

/** 是否为「失败可重试」状态 */
const isFail = (row: SaleRefundVO) => row.status === SaleRefundStatusEnum.FAIL
/** 是否可执行（待退款 / 失败可重试 均走执行接口） */
const canExecute = (row: SaleRefundVO) =>
  row.status === SaleRefundStatusEnum.WAIT || row.status === SaleRefundStatusEnum.FAIL
/** 是否可取消（待退款 / 失败可重试） */
const canCancel = (row: SaleRefundVO) => canExecute(row)

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await SaleRefundApi.getSaleRefundPage(queryParams)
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

/** 行操作（RowActions 口径：详情 > 执行 > 取消 直出，红冲标记进「更多」） */
const rowActions = (row: SaleRefundVO): RowAction[] => [
  {
    label: '详情',
    hidden: !checkPermi(['erp:sale-refund:query']),
    onClick: () => detailRef.value.open(row.id)
  },
  {
    label: row.status === SaleRefundStatusEnum.FAIL ? '重试执行' : '执行退款',
    type: 'primary',
    hidden: !checkPermi(['erp:sale-refund:execute']) || !canExecute(row),
    onClick: () => handleExecute(row)
  },
  {
    label: '取消',
    type: 'danger',
    hidden: !checkPermi(['erp:sale-refund:cancel']) || !canCancel(row),
    onClick: () => handleCancel(row)
  },
  {
    label: '红冲标记',
    hidden: !checkPermi(['erp:sale-refund:update']),
    onClick: () => redFlagFormRef.value.open(row)
  }
]

/** 建单 */
const formRef = ref()
/** 详情 */
const detailRef = ref()
/** 红冲标记 */
const redFlagFormRef = ref()

/** 执行退款（失败可重试状态同样走此接口） */
const handleExecute = async (row: SaleRefundVO) => {
  try {
    await message.confirm(
      row.status === SaleRefundStatusEnum.FAIL
        ? `确定重试执行退款单「${row.no}」吗？`
        : `确定执行退款单「${row.no}」吗？`
    )
    await SaleRefundApi.executeSaleRefund(row.id)
    message.success('退款执行成功')
    await getList()
  } catch {}
}

/** 取消退款单（仅待退款 / 失败可重试可取消） */
const handleCancel = async (row: SaleRefundVO) => {
  try {
    await message.confirm(`确定取消退款单「${row.no}」吗？取消后不可恢复。`)
    await SaleRefundApi.cancelSaleRefund(row.id)
    message.success(t('common.updateSuccess'))
    await getList()
  } catch {}
}

/** 初始化 **/
onMounted(async () => {
  await getList()
  // 结算账户（列表仅用于 id -> 名称 回显）
  try {
    const accounts: AccountVO[] = await AccountApi.getAccountSimpleList()
    accountMap.value = new Map(accounts.map((a) => [a.id, a.name]))
  } catch {}
})
</script>

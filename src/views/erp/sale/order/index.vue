<template>
  <doc-alert title="【销售】销售订单、出库、退货" url="https://doc.iocoder.cn/erp/sale/" />

  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="订单单号" prop="no">
        <el-input
          v-model="queryParams.no"
          placeholder="请输入订单单号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="产品" prop="productId">
        <el-select
          v-model="queryParams.productId"
          clearable
          filterable
          placeholder="请选择产品"
          class="!w-240px"
        >
          <el-option
            v-for="item in productList"
            :key="item.id"
            :label="
              item.standard
                ? item.name + ' · ' + item.standard
                : item.barCode
                  ? item.name + ' · ' + item.barCode
                  : item.name
            "
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="订单时间" prop="orderTime">
        <el-date-picker
          v-model="queryParams.orderTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="客户" prop="customerId">
        <el-select
          v-model="queryParams.customerId"
          clearable
          filterable
          placeholder="请选择客户"
          class="!w-240px"
        >
          <el-option
            v-for="item in customerList"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="创建人" prop="creator">
        <el-select
          v-model="queryParams.creator"
          clearable
          filterable
          placeholder="请选择创建人"
          class="!w-240px"
        >
          <el-option
            v-for="item in userList"
            :key="item.id"
            :label="item.nickname"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-240px">
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.ERP_AUDIT_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="queryParams.remark"
          placeholder="请输入备注"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="出库数量" prop="outStatus">
        <el-select
          v-model="queryParams.outStatus"
          placeholder="请选择出库数量"
          clearable
          class="!w-240px"
        >
          <el-option label="未出库" value="0" />
          <el-option label="部分出库" value="1" />
          <el-option label="全部出库" value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="退货数量" prop="returnStatus">
        <el-select
          v-model="queryParams.returnStatus"
          placeholder="请选择退货数量"
          clearable
          class="!w-240px"
        >
          <el-option label="未退货" value="0" />
          <el-option label="部分退货" value="1" />
          <el-option label="全部退货" value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['erp:sale-order:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button
          type="primary"
          plain
          @click="draftCreateRef.open()"
          v-hasPermi="['erp:sale-order:create']"
        >
          <Icon icon="ep:magic-stick" class="mr-5px" /> AI 起草
        </el-button>
        <el-button plain @click="draftListRef.open()">
          <Icon icon="ep:document" class="mr-5px" /> 我的草稿
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['erp:sale-order:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
        <el-button
          type="danger"
          plain
          @click="handleDelete(selectionList.map((item) => item.id!))"
          v-hasPermi="['erp:sale-order:delete']"
          :disabled="selectionList.length === 0"
        >
          <Icon icon="ep:delete" class="mr-5px" /> 删除
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table
      v-loading="loading"
      :data="list"
      :stripe="true"
      :show-overflow-tooltip="true"
      @selection-change="handleSelectionChange"
    >
      <el-table-column width="30" label="选择" type="selection" />
      <el-table-column min-width="180" label="订单单号" align="center" prop="no">
        <template #default="{ row }">
          {{ row.no }}
          <el-tag v-if="row.aiDraft" size="small" type="warning" effect="light" class="ml-4px">
            AI 起草
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="产品信息" align="center" prop="productNames" min-width="200" />
      <el-table-column label="客户" align="center" prop="customerName" />
      <el-table-column
        label="订单时间"
        align="center"
        prop="orderTime"
        :formatter="dateFormatter2"
        width="120px"
      />
      <el-table-column label="创建人" align="center" prop="creatorName" />
      <el-table-column
        label="总数量"
        align="center"
        prop="totalCount"
        :formatter="erpCountTableColumnFormatter"
      />
      <el-table-column
        label="出库数量"
        align="center"
        prop="outCount"
        :formatter="erpCountTableColumnFormatter"
      />
      <el-table-column label="发货状态" align="center" prop="deliveryStatus" width="90">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ERP_SALE_DELIVERY_STATUS" :value="scope.row.deliveryStatus" />
        </template>
      </el-table-column>
      <el-table-column
        label="退货数量"
        align="center"
        prop="returnCount"
        :formatter="erpCountTableColumnFormatter"
      />
      <el-table-column
        label="金额合计"
        align="center"
        prop="totalProductPrice"
        :formatter="erpPriceTableColumnFormatter"
      />
      <el-table-column
        label="含税金额"
        align="center"
        prop="totalPrice"
        :formatter="erpPriceTableColumnFormatter"
      />
      <el-table-column
        label="收取订金"
        align="center"
        prop="depositPrice"
        :formatter="erpPriceTableColumnFormatter"
      />
      <el-table-column label="状态" align="center" fixed="right" width="90" prop="status">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.ERP_AUDIT_STATUS" :value="scope.row.status" />
          <el-tag v-if="scope.row.closed" type="warning" class="ml-5px">已关闭</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" fixed="right" width="280">
        <template #default="scope">
          <el-button
            link
            @click="openForm('detail', scope.row.id)"
            v-hasPermi="['erp:sale-order:query']"
          >
            详情
          </el-button>
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['erp:sale-order:update']"
            :disabled="scope.row.status === 20"
          >
            编辑
          </el-button>
          <el-button
            link
            type="primary"
            @click="handleUpdateStatus(scope.row.id, 20)"
            v-hasPermi="['erp:sale-order:update-status']"
            v-if="scope.row.status === 10"
          >
            审批
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleUpdateStatus(scope.row.id, 10)"
            v-hasPermi="['erp:sale-order:update-status']"
            v-else
          >
            反审批
          </el-button>
          <!-- 平台定制：已审核订单可下推生成 MES 生产工单 -->
          <el-button
            link
            type="success"
            @click="handleCreateWorkOrders(scope.row.id)"
            v-hasPermi="['mes:pro-work-order:create']"
            v-if="scope.row.status === 20"
          >
            生成工单
          </el-button>
          <!-- 平台定制：关闭/开启订单终态 -->
          <el-button
            link
            type="warning"
            @click="handleUpdateClosed(scope.row.id, true)"
            v-hasPermi="['erp:sale-order:update-status']"
            v-if="scope.row.status === 20 && !scope.row.closed"
          >
            关闭
          </el-button>
          <el-button
            link
            type="primary"
            @click="handleUpdateClosed(scope.row.id, false)"
            v-hasPermi="['erp:sale-order:update-status']"
            v-if="scope.row.closed"
          >
            开启
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete([scope.row.id])"
            v-hasPermi="['erp:sale-order:delete']"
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
  <SaleOrderForm ref="formRef" @success="getList" @print="handlePrint" />
  <AiDraftCreateDialog ref="draftCreateRef" @success="handleDraftCreated" />
  <AiDraftListDialog ref="draftListRef" @open="handleDraftCreated" />
  <!-- 打印预览：独立视图，复用详情接口 -->
  <SaleOrderPrintDialog ref="printRef" />
</template>

<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { dateFormatter2 } from '@/utils/formatTime'
import download from '@/utils/download'
import { SaleOrderApi, SaleOrderVO } from '@/api/erp/sale/order'
import SaleOrderForm from './SaleOrderForm.vue'
import SaleOrderPrintDialog from './components/SaleOrderPrintDialog.vue'
import AiDraftCreateDialog from './components/AiDraftCreateDialog.vue'
import AiDraftListDialog from './components/AiDraftListDialog.vue'
import { AiSaleOrderDraftVO } from '@/api/ai/saleOrderDraft'
import { ProductApi, ProductVO } from '@/api/erp/product/product'
import { UserVO } from '@/api/system/user'
import * as UserApi from '@/api/system/user'
import { erpCountTableColumnFormatter, erpPriceTableColumnFormatter } from '@/utils'
import { CustomerApi, CustomerVO } from '@/api/erp/sale/customer'
import { createWorkOrderFromErpSaleOrder } from '@/api/mes/pro/workorder'
import { useRoute } from 'vue-router'

/** ERP 销售订单列表 */
defineOptions({ name: 'ErpSaleOrder' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
const route = useRoute()

const loading = ref(true) // 列表的加载中
const list = ref<SaleOrderVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  no: undefined,
  customerId: undefined,
  productId: undefined,
  orderTime: [],
  status: undefined,
  remark: undefined,
  creator: undefined,
  outStatus: undefined,
  returnStatus: undefined,
  deliveryStatus: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中
const productList = ref<ProductVO[]>([]) // 产品列表
const customerList = ref<CustomerVO[]>([]) // 客户列表
const userList = ref<UserVO[]>([]) // 用户列表

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await SaleOrderApi.getSaleOrderPage(queryParams)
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

/** AI 起草 / 我的草稿 */
const draftCreateRef = ref()
const draftListRef = ref()
const handleDraftCreated = (draft: AiSaleOrderDraftVO) => {
  formRef.value.openDraft(draft)
}

/** 打印预览（详情底部「打印」触发，复用详情接口） */
const printRef = ref()
const handlePrint = (id: number) => {
  printRef.value.open(id)
}

/** 删除按钮操作 */
const handleDelete = async (ids: number[]) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await SaleOrderApi.deleteSaleOrder(ids)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
    selectionList.value = selectionList.value.filter((item) => !ids.includes(item.id!))
  } catch {}
}

/** 审批/反审批操作 */
const handleUpdateStatus = async (id: number, status: number) => {
  try {
    // 审批的二次确认
    await message.confirm(`确定${status === 20 ? '审批' : '反审批'}该订单吗？`)
    // 发起审批
    await SaleOrderApi.updateSaleOrderStatus(id, status)
    message.success(`${status === 20 ? '审批' : '反审批'}成功`)
    // 刷新列表
    await getList()
  } catch {}
}

/** 平台定制：关闭/开启订单（关闭后不可再出库/退货/生成工单） */
const handleUpdateClosed = async (id: number, closed: boolean) => {
  try {
    await message.confirm(
      closed ? '关闭后订单不可再创建出库单、退货单和生成工单。确认关闭？' : '确认重新开启该订单？'
    )
    await SaleOrderApi.updateSaleOrderClosed(id, closed)
    message.success(closed ? '订单已关闭' : '订单已开启')
    await getList()
  } catch {}
}

/** 平台定制：按订单行下推生成 MES 生产工单（订单须已审核） */
const handleCreateWorkOrders = async (id: number) => {
  try {
    await message.confirm(
      '将按订单行生成 MES 生产工单（物料按编码自动匹配，已有工单的行自动跳过）。确认生成？'
    )
    const result = await createWorkOrderFromErpSaleOrder(id)
    if (result.createdCount > 0) {
      message.success(
        `已生成 ${result.createdCount} 张生产工单` +
          (result.skippedCount > 0 ? `，${result.skippedCount} 行已有工单自动跳过` : '') +
          '，请前往 MES「生产工单」查看排产'
      )
      // 平台定制：无产品 BOM 的产品，生成工单的 BOM 为空，提示去补录
      if (result.noBomProducts?.length > 0) {
        message.warning(
          `以下产品未配置产品 BOM，对应工单 BOM 为空：${result.noBomProducts.join('、')}，` +
            '请前往 MES「产品 BOM」补录后重新确认工单'
        )
      }
    } else {
      message.warning('该订单所有行均已生成过生产工单，无新增')
    }
    await getList()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await SaleOrderApi.exportSaleOrder(queryParams)
    download.excel(data, '销售订单.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 选中操作 */
const selectionList = ref<SaleOrderVO[]>([])
const handleSelectionChange = (rows: SaleOrderVO[]) => {
  selectionList.value = rows
}

/** 初始化 **/
onMounted(async () => {
  await getList()
  // 加载产品、仓库列表、客户
  productList.value = await ProductApi.getProductSimpleList()
  customerList.value = await CustomerApi.getCustomerSimpleList()
  userList.value = await UserApi.getSimpleUserList()
  // 原始订单双向跳转：/sales/business/order?openId=xxx 直达系统单详情
  const openId = Number(route.query.openId)
  if (openId) {
    openForm('detail', openId)
  }
})
// TODO 芋艿：可优化功能：列表界面，支持导入
// TODO 芋艿：可优化功能：详情界面，支持打印
</script>

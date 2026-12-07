<!-- 平台定制 · 第④项 MRP：建议转正式单
  请购建议 → 采购订单草稿（POST /erp/mrp/suggestion/convert-purchase，需指定供应商）
  工单建议 → 生产工单（POST /erp/mrp/suggestion/convert-work-order，需指定来源销售订单，
              该订单必须在该建议的需求来源中，后端会校验）
  转出成功后回显 biz_no（采购单号 / 工单正式单号）。
-->
<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="560px">
    <el-form ref="formRef" v-loading="formLoading" :model="formData" :rules="formRules" label-width="110px">
      <el-form-item label="物料编码">
        <el-input :model-value="suggestion?.itemCode" disabled />
      </el-form-item>
      <el-form-item label="建议量">
        <el-input :model-value="suggestion?.suggestCount" disabled />
      </el-form-item>

      <!-- 请购：供应商 / 结算账户 / 备注 -->
      <template v-if="isPurchase">
        <el-form-item label="供应商" prop="supplierId">
          <el-select v-model="formData.supplierId" filterable clearable placeholder="请选择供应商" class="!w-100%">
            <el-option v-for="item in supplierList" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="结算账户" prop="accountId">
          <el-select v-model="formData.accountId" filterable clearable placeholder="选填" class="!w-100%">
            <el-option v-for="item in accountList" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="formData.remark" placeholder="选填" />
        </el-form-item>
      </template>

      <!-- 工单：来源销售订单 -->
      <template v-else>
        <el-form-item label="来源订单" prop="orderId">
          <el-select v-model="formData.orderId" filterable clearable placeholder="请选择需求来源中的销售订单" class="!w-100%">
            <el-option v-for="item in sourceOrderOptions" :key="item.id" :label="item.no" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-alert
          v-if="sourceOrderOptions.length === 0"
          type="warning"
          :closable="false"
          show-icon
          title="未能在需求来源中解析到可下推的销售订单，无法转工单"
        />
      </template>
    </el-form>
    <template #footer>
      <el-button type="primary" :loading="formLoading" @click="submitForm" v-hasPermi="['erp:mrp:convert']">确认转单</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { MrpApi, MrpSuggestionVO, MRP_SUGGESTION_TYPE } from '@/api/erp/mrp'
import { SupplierApi } from '@/api/erp/purchase/supplier'
import { AccountApi } from '@/api/erp/finance/account'
import { SaleOrderApi } from '@/api/erp/sale/order'

defineOptions({ name: 'MrpSuggestionConvertDialog' })

const emit = defineEmits(['success'])
const message = useMessage()

const dialogVisible = ref(false)
const formLoading = ref(false)
const suggestion = ref<MrpSuggestionVO | null>(null)
const supplierList = ref<any[]>([])
const accountList = ref<any[]>([])
const sourceOrderOptions = ref<{ id: number; no: string }[]>([])

const isPurchase = computed(() => suggestion.value?.suggestionType === MRP_SUGGESTION_TYPE.PURCHASE)
const dialogTitle = computed(() => (isPurchase.value ? '请购建议转采购订单' : '工单建议转生产工单'))

const formData = reactive({
  supplierId: undefined as number | undefined,
  accountId: undefined as number | undefined,
  remark: '',
  orderId: undefined as number | undefined
})
const formRules = computed(() =>
  isPurchase.value
    ? { supplierId: [{ required: true, message: '请选择供应商', trigger: 'change' }] }
    : { orderId: [{ required: true, message: '请选择来源销售订单', trigger: 'change' }] }
)
const formRef = ref()

/** 把「需求来源订单号」解析成可选的销售订单（多单场景逐个查 id） */
const resolveSourceOrders = async (sourceOrderNos?: string) => {
  const nos = (sourceOrderNos || '')
    .split(/[\s,，;；]+/)
    .map((item) => item.trim())
    .filter((item) => !!item)
  const options: { id: number; no: string }[] = []
  for (const no of nos) {
    try {
      const page = await SaleOrderApi.getSaleOrderPage({ pageNo: 1, pageSize: 1, no })
      const hit = page?.list?.[0]
      if (hit?.id) {
        options.push({ id: hit.id, no: hit.no ?? no })
      }
    } catch {
      // 单条解析失败不影响其它订单
    }
  }
  sourceOrderOptions.value = options
}

const open = async (row: MrpSuggestionVO) => {
  suggestion.value = row
  formData.supplierId = undefined
  formData.accountId = undefined
  formData.remark = ''
  formData.orderId = undefined
  sourceOrderOptions.value = []
  dialogVisible.value = true
  formRef.value?.clearValidate()
  if (isPurchase.value) {
    if (supplierList.value.length === 0) {
      supplierList.value = await SupplierApi.getSupplierSimpleList()
    }
    if (accountList.value.length === 0) {
      accountList.value = await AccountApi.getAccountSimpleList()
    }
  } else {
    await resolveSourceOrders(row.sourceOrderNos)
  }
}
defineExpose({ open })

const submitForm = async () => {
  await formRef.value.validate()
  if (!suggestion.value) {
    return
  }
  formLoading.value = true
  try {
    if (isPurchase.value) {
      const resp = await MrpApi.convertPurchase({
        suggestionId: suggestion.value.id,
        supplierId: formData.supplierId!,
        accountId: formData.accountId,
        remark: formData.remark || undefined
      })
      message.success(`已生成采购订单草稿：${resp.orderNo}`)
    } else {
      const resp = await MrpApi.convertWorkOrder({
        suggestionId: suggestion.value.id,
        orderId: formData.orderId!
      })
      message.success(
        `已生成工单 ${resp.createdCount} 张（跳过 ${resp.skippedCount} 行），正式单号：${resp.bizNo}`
      )
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}
</script>

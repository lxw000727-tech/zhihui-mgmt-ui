<!-- 签收登记 -->
<template>
  <Dialog title="签收登记" v-model="dialogVisible" :scroll="true" max-height="70vh" width="1100">
    <el-descriptions :column="3" border class="mb-15px">
      <el-descriptions-item label="发运单号">{{ shipment?.no }}</el-descriptions-item>
      <el-descriptions-item label="客户">{{ shipment?.customerName || '-' }}</el-descriptions-item>
      <el-descriptions-item label="配送方式">
        <dict-tag
          v-if="shipment"
          :type="SHIPMENT_DICT_TYPE.DELIVERY_METHOD"
          :value="shipment.deliveryMethod"
        />
      </el-descriptions-item>
    </el-descriptions>
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="90px"
      v-loading="formLoading"
    >
      <el-row :gutter="16">
        <el-col :span="8">
          <el-form-item label="签收人" prop="signPerson">
            <el-input v-model.trim="formData.signPerson" placeholder="请输入签收人" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="完成签收" prop="finish">
            <!-- 签满自动勾选后提示；未签满时沿用原说明 -->
            <el-switch v-model="formData.finish" @change="onFinishChange" />
            <span
              v-if="showAutoFinishHint"
              class="ml-10px text-12px"
              style="color: var(--el-color-success)"
            >
              已全部签满，将完成签收
            </span>
            <span v-else class="ml-10px text-12px text-gray-500">
              开启后每行签收+拒收须等于发运数量，发运单转为已完成
            </span>
          </el-form-item>
        </el-col>
      </el-row>
      <ShipmentSignItemsForm ref="itemsFormRef" :items="formData.items" />
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :loading="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { SaleShipmentApi, type SaleShipmentSignReqVO } from '@/api/erp/sale/shipment'
import type { FormInstance, FormRules } from 'element-plus'
import { ProductApi } from '@/api/erp/product/product'
import { SHIPMENT_DICT_TYPE } from './constants'
import type { ShipmentSignItemRowVO } from './types'
import { useSignAutoFinish } from './useSignAutoFinish'
import ShipmentSignItemsForm from './ShipmentSignItemsForm.vue'

/** 签收登记表单 */
defineOptions({ name: 'ErpSaleShipmentSignForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 加载/提交中
const formRef = ref<FormInstance>() // 表单 Ref
const itemsFormRef = ref<InstanceType<typeof ShipmentSignItemsForm>>() // 明细 Ref
const shipment = ref<{ no: string; customerName?: string | null; deliveryMethod: number }>()

const formData = reactive({
  id: undefined as number | string | undefined,
  signPerson: undefined as string | undefined,
  finish: false,
  items: [] as ShipmentSignItemRowVO[]
})
const formRules = reactive<FormRules>({
  signPerson: [{ required: true, message: '签收人不能为空', trigger: 'blur' }]
})

/** 签满自动勾选「完成签收」 */
const { showAutoFinishHint, onFinishChange, resetAutoFinish } = useSignAutoFinish(
  () => formData.items,
  formData
)

/** 打开弹窗 */
const open = async (row: {
  id: number | string
  no: string
  customerName?: string | null
  deliveryMethod: number
}) => {
  dialogVisible.value = true
  formLoading.value = true
  resetAutoFinish()
  formData.id = row.id
  formData.signPerson = undefined
  formData.finish = false
  formData.items = []
  formRef.value?.clearValidate()
  try {
    const [detail, products] = await Promise.all([
      SaleShipmentApi.getSaleShipment(row.id),
      ProductApi.getProductSimpleList()
    ])
    shipment.value = row
    formData.items = (detail?.items ?? []).map((item) => ({
      itemId: item.id,
      productId: item.productId ?? undefined,
      productName: products.find((product) => String(product.id) === String(item.productId))?.name,
      count: Number(item.count ?? 0),
      signedCount: Number(item.signedCount ?? 0),
      rejectedCount: Number(item.rejectedCount ?? 0),
      remark: item.remark ?? undefined
    }))
  } finally {
    formLoading.value = false
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits<{
  (e: 'success', value: number | string): void
}>()
const submitForm = async () => {
  await formRef.value?.validate()
  const error = itemsFormRef.value?.validate(formData.finish)
  if (error) {
    message.error(error)
    return
  }
  // 操作前二次确认
  const items = itemsFormRef.value?.buildItems(formData.finish) ?? []
  try {
    await message.confirm(
      formData.finish
        ? `确定提交发运单「${shipment.value?.no ?? ''}」的签收登记并完成签收吗？`
        : `确定提交发运单「${shipment.value?.no ?? ''}」的签收登记吗？`
    )
  } catch {
    return
  }
  const data: SaleShipmentSignReqVO = {
    id: formData.id as number | string,
    signPerson: formData.signPerson as string,
    finish: formData.finish,
    items
  }
  formLoading.value = true
  try {
    await SaleShipmentApi.signSaleShipment(data)
    message.success(t('common.updateSuccess'))
    dialogVisible.value = false
    emit('success', formData.id as number | string)
  } finally {
    formLoading.value = false
  }
}
</script>

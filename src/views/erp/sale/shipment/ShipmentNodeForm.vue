<!-- 登记运输节点（1已装车/2已发运/3已到达 为过程节点；4/5/6 签收类节点需同时登记签收明细） -->
<template>
  <Dialog
    title="登记运输节点"
    v-model="dialogVisible"
    :scroll="true"
    max-height="70vh"
    width="1100"
  >
    <el-descriptions :column="3" border class="mb-15px">
      <el-descriptions-item label="发运单号">{{ shipment?.no }}</el-descriptions-item>
      <el-descriptions-item label="客户">{{ shipment?.customerName || '-' }}</el-descriptions-item>
      <el-descriptions-item label="最近节点">
        <dict-tag
          v-if="shipment?.currentNode != null"
          :type="SHIPMENT_DICT_TYPE.NODE_STATUS"
          :value="shipment.currentNode"
        />
        <span v-else>-</span>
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
          <el-form-item label="节点" prop="nodeStatus">
            <el-select
              v-model="formData.nodeStatus"
              placeholder="请选择节点（只许前进）"
              class="!w-1/1"
            >
              <el-option
                v-for="option in nodeStatusOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="发生时间" prop="occurTime">
            <el-date-picker
              v-model="formData.occurTime"
              type="datetime"
              value-format="x"
              placeholder="选择发生时间"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="地点" prop="location">
            <el-input v-model.trim="formData.location" placeholder="请输入地点" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="备注" prop="remark">
            <el-input v-model.trim="formData.remark" placeholder="请输入备注" />
          </el-form-item>
        </el-col>
        <!-- 签收类节点 -->
        <template v-if="isSignNode">
          <el-col :span="8">
            <el-form-item label="签收人" prop="signPerson">
              <el-input v-model.trim="formData.signPerson" placeholder="请输入签收人" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="完成签收" prop="finish">
              <!-- 签满自动勾选后提示；未签满时不显示 -->
              <el-switch v-model="formData.finish" @change="onFinishChange" />
              <span
                v-if="showAutoFinishHint"
                class="ml-10px text-12px"
                style="color: var(--el-color-success)"
              >
                已全部签满，将完成签收
              </span>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <ShipmentSignItemsForm ref="itemsFormRef" :items="formData.signItems" />
          </el-col>
        </template>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :loading="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import {
  SaleShipmentApi,
  type ShipmentNodeCreateReqVO,
  type ShipmentNodeVO
} from '@/api/erp/sale/shipment'
import type { FormInstance, FormRules } from 'element-plus'
import { ProductApi } from '@/api/erp/product/product'
import { getIntDictOptions } from '@/utils/dict'
import { formatNullableDate } from '@/utils/formatTime'
import { SHIPMENT_DICT_TYPE, ShipmentNodeStatus } from './constants'
import type { ShipmentSignItemRowVO } from './types'
import { useSignAutoFinish } from './useSignAutoFinish'
import ShipmentSignItemsForm from './ShipmentSignItemsForm.vue'

/** 登记运输节点表单 */
defineOptions({ name: 'ErpSaleShipmentNodeForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 加载/提交中
const formRef = ref<FormInstance>() // 表单 Ref
const itemsFormRef = ref<InstanceType<typeof ShipmentSignItemsForm>>() // 签收明细 Ref
const shipment = ref<{
  id: number | string
  no: string
  customerName?: string | null
  currentNode?: number | null
}>()
const eligibleNodeStatuses = ref<number[]>([]) // 可登记的节点
const minOccurTime = ref<number | null>(null) // 不得早于最近节点时间

const formData = reactive({
  nodeStatus: undefined as number | undefined,
  occurTime: undefined as number | undefined,
  location: undefined as string | undefined,
  remark: undefined as string | undefined,
  signPerson: undefined as string | undefined,
  finish: false,
  signItems: [] as ShipmentSignItemRowVO[]
})

/** 签满自动勾选「完成签收」（签收类节点） */
const { showAutoFinishHint, onFinishChange, resetAutoFinish } = useSignAutoFinish(
  () => formData.signItems,
  formData
)

/** 时间截断到秒（后端 occur_time 精度为秒） */
const truncateToSecond = (time: number) => Math.floor(time / 1000) * 1000

const formRules = reactive<FormRules>({
  nodeStatus: [{ required: true, message: '节点不能为空', trigger: 'change' }],
  occurTime: [
    { required: true, message: '发生时间不能为空', trigger: 'change' },
    {
      validator: (_rule, value: number, callback) => {
        const time = truncateToSecond(Number(value))
        if (time > truncateToSecond(Date.now())) {
          callback(new Error('发生时间不能晚于当前时间'))
          return
        }
        if (minOccurTime.value != null && time < minOccurTime.value) {
          callback(
            new Error(`发生时间不能早于最近节点时间 ${formatNullableDate(minOccurTime.value)}`)
          )
          return
        }
        callback()
      },
      trigger: 'change'
    }
  ],
  signPerson: [
    {
      validator: (_rule, value: string, callback) => {
        if (isSignNode.value && !value?.trim()) {
          callback(new Error('签收类节点必须填写签收人'))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ]
})

const isSignNode = computed(() => (formData.nodeStatus ?? 0) >= ShipmentNodeStatus.SIGNED)
const nodeStatusOptions = computed(() =>
  getIntDictOptions(SHIPMENT_DICT_TYPE.NODE_STATUS).filter((option) =>
    eligibleNodeStatuses.value.includes(Number(option.value))
  )
)

/** 打开弹窗 */
const open = async (row: {
  id: number | string
  no: string
  customerName?: string | null
  currentNode?: number | null
  timeline?: ShipmentNodeVO[] | null
  eligibleNodeStatuses: number[]
  defaultNodeStatus?: number
}) => {
  dialogVisible.value = true
  resetAutoFinish()
  shipment.value = row
  eligibleNodeStatuses.value = row.eligibleNodeStatuses ?? []
  const times = (row.timeline ?? []).map((node) => Number(node.occurTime)).filter(Boolean)
  minOccurTime.value = times.length ? Math.max(...times) : null
  formData.nodeStatus = row.defaultNodeStatus
  formData.occurTime = truncateToSecond(Date.now())
  formData.location = undefined
  formData.remark = undefined
  formData.signPerson = undefined
  formData.finish = false
  formData.signItems = []
  formRef.value?.clearValidate()
  // 签收类节点需要明细：存在可选的签收类节点时预载
  if (eligibleNodeStatuses.value.some((status) => status >= ShipmentNodeStatus.SIGNED)) {
    formLoading.value = true
    try {
      await loadSignItems(row.id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 加载签收明细 */
const loadSignItems = async (id: number | string) => {
  const [detail, products] = await Promise.all([
    SaleShipmentApi.getSaleShipment(id),
    ProductApi.getProductSimpleList()
  ])
  formData.signItems = (detail?.items ?? []).map((item) => ({
    itemId: item.id,
    productId: item.productId ?? undefined,
    productName: products.find((product) => String(product.id) === String(item.productId))?.name,
    count: Number(item.count ?? 0),
    signedCount: Number(item.signedCount ?? 0),
    rejectedCount: Number(item.rejectedCount ?? 0),
    remark: item.remark ?? undefined
  }))
}

/** 提交表单 */
const emit = defineEmits<{
  (e: 'success', value: number | string): void
}>()
const submitForm = async () => {
  await formRef.value?.validate()
  const nodeStatus = formData.nodeStatus as number
  const base = {
    id: shipment.value?.id as number | string,
    occurTime: truncateToSecond(Number(formData.occurTime)),
    location: formData.location?.trim() || null,
    remark: formData.remark?.trim() || null
  }
  let data: ShipmentNodeCreateReqVO
  if (nodeStatus >= ShipmentNodeStatus.SIGNED) {
    const error = itemsFormRef.value?.validate(formData.finish)
    if (error) {
      message.error(error)
      return
    }
    data = {
      ...base,
      nodeStatus: nodeStatus as 4 | 5 | 6,
      signItems: itemsFormRef.value?.buildItems(formData.finish) ?? [],
      signPerson: formData.signPerson as string
    }
  } else {
    data = { ...base, nodeStatus: nodeStatus as 1 | 2 | 3 }
  }
  // 操作前二次确认
  try {
    await message.confirm(
      `确定为发运单「${shipment.value?.no ?? ''}」登记运输节点（${formatNullableDate(base.occurTime)}）吗？`
    )
  } catch {
    return
  }
  formLoading.value = true
  try {
    await SaleShipmentApi.addShipmentNode(data)
    message.success(t('common.createSuccess'))
    dialogVisible.value = false
    emit('success', base.id)
  } finally {
    formLoading.value = false
  }
}
</script>

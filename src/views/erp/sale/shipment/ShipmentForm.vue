<!-- 新建发运单 -->
<template>
  <Dialog
    title="新建发运单"
    v-model="dialogVisible"
    :scroll="true"
    max-height="70vh"
    width="min(1024px, 94vw)"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="110px"
      v-loading="formLoading"
    >
      <el-row :gutter="16">
        <el-col :span="8">
          <el-form-item label="销售出库单" prop="outId">
            <el-input v-model="formData.outNo" readonly placeholder="请选择销售出库单">
              <template #append>
                <el-button @click="openOutList"><Icon icon="ep:search" /> 选择</el-button>
              </template>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="客户">
            <el-input
              :model-value="formData.customerName"
              disabled
              placeholder="选择出库单后带出"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="关联订单">
            <el-input :model-value="formData.orderNo" disabled placeholder="选择出库单后带出" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="配送方式" prop="deliveryMethod">
            <el-select
              v-model="formData.deliveryMethod"
              placeholder="请选择配送方式"
              class="!w-1/1"
            >
              <el-option
                v-for="option in getIntDictOptions(SHIPMENT_DICT_TYPE.DELIVERY_METHOD)"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="通知单号" prop="noticeCode">
            <el-input v-model.trim="formData.noticeCode" placeholder="请输入发货通知单号" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="备注" prop="remark">
            <el-input v-model.trim="formData.remark" placeholder="请输入备注" />
          </el-form-item>
        </el-col>

        <!-- 方式1：厂家配送自有车 -->
        <template v-if="formData.deliveryMethod === DeliveryMethod.FACTORY">
          <el-col :span="8">
            <el-form-item label="车牌号" prop="vehiclePlate">
              <el-input v-model.trim="formData.vehiclePlate" placeholder="请输入车牌号" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="司机姓名" prop="driverName">
              <el-input v-model.trim="formData.driverName" placeholder="请输入司机姓名" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="司机电话" prop="driverPhone">
              <el-input v-model.trim="formData.driverPhone" placeholder="请输入司机电话" />
            </el-form-item>
          </el-col>
        </template>

        <!-- 方式2：第三方物流托运 -->
        <template v-if="formData.deliveryMethod === DeliveryMethod.LOGISTICS">
          <el-col :span="8">
            <el-form-item label="承运商" prop="carrierName">
              <el-input v-model.trim="formData.carrierName" placeholder="请输入承运商" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="运单号" prop="waybillNo">
              <el-input v-model.trim="formData.waybillNo" placeholder="可空，发运后补录" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="运费承担方" prop="freightBearType">
              <el-select
                v-model="formData.freightBearType"
                clearable
                placeholder="请选择运费承担方"
                class="!w-1/1"
              >
                <el-option
                  v-for="option in getIntDictOptions(SHIPMENT_DICT_TYPE.FREIGHT_BEAR_TYPE)"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="运费金额" prop="freightAmount">
              <el-input-number
                v-model="formData.freightAmount"
                :min="0"
                :precision="2"
                controls-position="right"
                placeholder="请输入运费金额"
                class="!w-1/1"
              />
            </el-form-item>
          </el-col>
        </template>

        <!-- 方式3：送中转仓 VMI -->
        <template v-if="formData.deliveryMethod === DeliveryMethod.VMI">
          <el-col :span="8">
            <el-form-item label="中转仓" prop="destWarehouseId">
              <el-select
                v-model="formData.destWarehouseId"
                clearable
                filterable
                placeholder="请选择中转仓"
                class="!w-1/1"
              >
                <el-option
                  v-for="item in warehouseList"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </template>

        <!-- 方式4：客户自提 -->
        <template v-if="formData.deliveryMethod === DeliveryMethod.PICKUP">
          <el-col :span="8">
            <el-form-item label="提货人" prop="pickupPerson">
              <el-input v-model.trim="formData.pickupPerson" placeholder="请输入提货人" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="提货人电话" prop="pickupPhone">
              <el-input v-model.trim="formData.pickupPhone" placeholder="请输入提货人电话" />
            </el-form-item>
          </el-col>
        </template>

        <!-- 收货信息 -->
        <el-col :span="8">
          <el-form-item label="收货人" prop="consigneeName">
            <el-input v-model.trim="formData.consigneeName" placeholder="请输入收货人" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="收货人电话" prop="consigneeTelephone">
            <el-input v-model.trim="formData.consigneeTelephone" placeholder="请输入收货人电话" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="收货地址" prop="consigneeAddress">
            <el-input v-model.trim="formData.consigneeAddress" placeholder="请输入收货地址" />
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 发运明细 -->
      <el-divider content-position="left">发运明细</el-divider>
      <el-alert
        v-if="formData.items.length === 0"
        title="请先选择销售出库单，带出可发明细"
        type="info"
        :closable="false"
        class="mb-10px"
      />
      <el-table
        v-loading="itemsLoading"
        :data="formData.items"
        :show-summary="formData.items.length > 0"
        :summary-method="getSummaries"
        :stripe="true"
      >
        <el-table-column label="序号" type="index" align="center" width="60" />
        <el-table-column label="产品名称" min-width="180" prop="productName" />
        <el-table-column label="单位" width="80" prop="productUnitName" />
        <el-table-column label="出库数量" align="right" width="110" prop="outCount">
          <template #default="{ row }">{{ erpCountInputFormatter(row.outCount) }}</template>
        </el-table-column>
        <el-table-column label="已发运" align="right" width="110" prop="occupiedCount">
          <template #default="{ row }">{{ erpCountInputFormatter(row.occupiedCount) }}</template>
        </el-table-column>
        <el-table-column label="可发数量" align="right" width="110" prop="availableCount">
          <template #default="{ row }">{{ erpCountInputFormatter(row.availableCount) }}</template>
        </el-table-column>
        <el-table-column label="本次发运" width="180">
          <template #default="{ row }">
            <el-input-number
              v-model="row.count"
              :min="0"
              :max="row.availableCount"
              :precision="2"
              :disabled="row.availableCount <= 0"
              controls-position="right"
              class="!w-100%"
            />
          </template>
        </el-table-column>
        <el-table-column label="备注" min-width="150">
          <template #default="{ row }">
            <el-input v-model.trim="row.remark" placeholder="请输入备注" />
          </template>
        </el-table-column>
      </el-table>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :loading="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>

  <!-- 可建发运单的销售出库单列表 -->
  <ShipmentOutEnableList ref="outListRef" @success="handleOutChange" />
</template>

<script setup lang="ts">
import {
  SaleShipmentApi,
  type SaleShipmentCreateItemReqVO,
  type SaleShipmentCreateReqVO
} from '@/api/erp/sale/shipment'
import { WarehouseApi, WarehouseVO } from '@/api/erp/stock/warehouse'
import type { FormInstance, FormRules } from 'element-plus'
import { erpCountInputFormatter, getSumValue } from '@/utils'
import { getIntDictOptions } from '@/utils/dict'
import ShipmentOutEnableList from './ShipmentOutEnableList.vue'
import { DeliveryMethod, SHIPMENT_DICT_TYPE } from './constants'
import { calcAvailableCount, getOccupiedCountMap } from './helpers'
import type { SaleOutDetailVO, ShipmentFormItemVO } from './types'

/** ERP 销售发运单表单（新建） */
defineOptions({ name: 'ErpSaleShipmentForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const formLoading = ref(false) // 提交的按钮禁用
const itemsLoading = ref(false) // 明细加载中
const formRef = ref<FormInstance>() // 表单 Ref
const warehouseList = ref<WarehouseVO[]>([]) // 仓库列表

const formData = ref({
  outId: undefined as number | string | undefined,
  outNo: undefined as string | undefined,
  customerName: undefined as string | undefined,
  orderNo: undefined as string | undefined,
  noticeCode: undefined as string | undefined,
  deliveryMethod: undefined as number | undefined,
  carrierName: undefined as string | undefined,
  waybillNo: undefined as string | undefined,
  freightAmount: undefined as number | undefined,
  freightBearType: undefined as number | undefined,
  vehiclePlate: undefined as string | undefined,
  driverName: undefined as string | undefined,
  driverPhone: undefined as string | undefined,
  pickupPerson: undefined as string | undefined,
  pickupPhone: undefined as string | undefined,
  destWarehouseId: undefined as number | string | undefined,
  consigneeName: undefined as string | undefined,
  consigneeTelephone: undefined as string | undefined,
  consigneeAddress: undefined as string | undefined,
  remark: undefined as string | undefined,
  items: [] as ShipmentFormItemVO[]
})
const formRules = reactive<FormRules>({
  outId: [{ required: true, message: '销售出库单不能为空', trigger: 'change' }],
  deliveryMethod: [{ required: true, message: '配送方式不能为空', trigger: 'change' }]
})

/** 空字符串转 null（可选字段为空时不传） */
const clean = (value?: string) => value?.trim() || null

/** 打开弹窗 */
const open = async () => {
  dialogVisible.value = true
  resetForm()
  warehouseList.value = await WarehouseApi.getWarehouseSimpleList()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    outId: undefined,
    outNo: undefined,
    customerName: undefined,
    orderNo: undefined,
    noticeCode: undefined,
    deliveryMethod: undefined,
    carrierName: undefined,
    waybillNo: undefined,
    freightAmount: undefined,
    freightBearType: undefined,
    vehiclePlate: undefined,
    driverName: undefined,
    driverPhone: undefined,
    pickupPerson: undefined,
    pickupPhone: undefined,
    destWarehouseId: undefined,
    consigneeName: undefined,
    consigneeTelephone: undefined,
    consigneeAddress: undefined,
    remark: undefined,
    items: []
  }
  formRef.value?.clearValidate()
}

/**
 * 清空某一配送方式的专属字段
 * 切换配送方式时调用，避免上一方式填写的车牌/司机/承运等值被隐藏后随表单提交落库
 */
const clearMethodFields = (method: number | undefined) => {
  const data = formData.value
  switch (method) {
    case DeliveryMethod.FACTORY:
      data.vehiclePlate = undefined
      data.driverName = undefined
      data.driverPhone = undefined
      break
    case DeliveryMethod.LOGISTICS:
      data.carrierName = undefined
      data.waybillNo = undefined
      data.freightAmount = undefined
      data.freightBearType = undefined
      break
    case DeliveryMethod.VMI:
      data.destWarehouseId = undefined
      break
    case DeliveryMethod.PICKUP:
      data.pickupPerson = undefined
      data.pickupPhone = undefined
      break
    default:
      break
  }
}

/** 切换配送方式：清空上一方式的专属字段（首次选择与重置时没有可清的值） */
watch(
  () => formData.value.deliveryMethod,
  (method, previous) => {
    if (previous != null && method !== previous) {
      clearMethodFields(previous)
    }
  }
)

/** 字段仅在其所属配送方式为当前方式时取值，否则置空（与切换清空互为兜底） */
const owned = <T extends string | number>(method: number, value: T | undefined) =>
  formData.value.deliveryMethod === method ? value : undefined

/** 打开【可建发运单的销售出库单列表】弹窗 */
const outListRef = ref() // 销售出库单列表 Ref
const openOutList = () => {
  outListRef.value.open()
}

/** 选中出库单后带出可发明细 */
let outRequestId = 0 // 请求序号：快速连续切换出库单时，丢弃先发后至的旧响应
const handleOutChange = async (out: SaleOutDetailVO) => {
  const requestId = ++outRequestId
  formData.value.outId = out.id
  formData.value.outNo = out.no
  formData.value.customerName = out.customerName
  formData.value.orderNo = out.orderNo
  formData.value.items = []
  itemsLoading.value = true
  try {
    const occupiedMap = await getOccupiedCountMap(out.id)
    // 已切换到其他出库单：旧响应作废，不覆盖当前出库单的明细
    if (requestId !== outRequestId) {
      return
    }
    formData.value.items = (out.items ?? []).map((item) => {
      const outCount = Number(item.count ?? 0)
      const occupiedCount = occupiedMap.get(String(item.id)) ?? 0
      return {
        outItemId: item.id,
        productId: item.productId,
        productName: item.productName,
        productUnitName: item.productUnitName,
        outCount,
        occupiedCount,
        availableCount: calcAvailableCount(outCount, occupiedCount)
      }
    })
  } finally {
    if (requestId === outRequestId) {
      itemsLoading.value = false
    }
  }
}

/** 明细合计 */
const getSummaries = (param: SummaryMethodProps) => {
  const { columns, data } = param
  const sums: string[] = []
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    if (['outCount', 'occupiedCount', 'availableCount'].includes(column.property)) {
      sums[index] = erpCountInputFormatter(
        getSumValue(data.map((item: ShipmentFormItemVO) => item[column.property]))
      )
    } else {
      sums[index] = ''
    }
  })
  return sums
}

/** 提交表单 */
const emit = defineEmits<{
  (e: 'success', value: number | string): void
}>()
const submitForm = async () => {
  await formRef.value?.validate()
  // 配送信息按方式校验（与后端 validateDeliveryInfo 一致）
  const data = formData.value
  const requireFields: Array<[string | undefined, string]> = []
  const appendRequired = (value: string | undefined, label: string) =>
    requireFields.push([value, label])
  if (data.deliveryMethod === DeliveryMethod.FACTORY) {
    appendRequired(data.vehiclePlate, '车牌号')
    appendRequired(data.driverName, '司机姓名')
    appendRequired(data.driverPhone, '司机电话')
  } else if (data.deliveryMethod === DeliveryMethod.LOGISTICS) {
    appendRequired(data.carrierName, '承运商')
  } else if (data.deliveryMethod === DeliveryMethod.PICKUP) {
    appendRequired(data.pickupPerson, '提货人')
    appendRequired(data.pickupPhone, '提货人电话')
  }
  const missing = requireFields.find(([value]) => !clean(value))
  if (missing) {
    message.error(`请填写${missing[1]}`)
    return
  }
  if (data.deliveryMethod === DeliveryMethod.VMI && data.destWarehouseId == null) {
    message.error('请选择中转仓')
    return
  }
  // 明细校验：至少一行，数量为正且不超可发数量
  const items: SaleShipmentCreateItemReqVO[] = []
  for (const row of data.items) {
    const count = Number(row.count ?? 0)
    if (count <= 0) {
      continue
    }
    if (count > Number(row.availableCount)) {
      message.error(`「${row.productName ?? row.outItemId}」本次发运数量不能超过可发数量`)
      return
    }
    items.push({
      outItemId: row.outItemId,
      count,
      remark: clean(row.remark)
    })
  }
  if (items.length === 0) {
    message.error('请至少填写一行本次发运数量')
    return
  }
  // 发起请求（专属字段仅在所属方式为当前方式时取值，避免其他方式的值落库）
  formLoading.value = true
  try {
    const res = await SaleShipmentApi.createSaleShipment({
      outId: data.outId as number | string,
      noticeCode: clean(data.noticeCode),
      deliveryMethod: data.deliveryMethod as number,
      carrierName: clean(owned(DeliveryMethod.LOGISTICS, data.carrierName)),
      carrierId: null,
      vehiclePlate: clean(owned(DeliveryMethod.FACTORY, data.vehiclePlate)),
      driverName: clean(owned(DeliveryMethod.FACTORY, data.driverName)),
      driverPhone: clean(owned(DeliveryMethod.FACTORY, data.driverPhone)),
      waybillNo: clean(owned(DeliveryMethod.LOGISTICS, data.waybillNo)),
      pickupPerson: clean(owned(DeliveryMethod.PICKUP, data.pickupPerson)),
      pickupPhone: clean(owned(DeliveryMethod.PICKUP, data.pickupPhone)),
      destWarehouseId:
        data.deliveryMethod === DeliveryMethod.VMI ? (data.destWarehouseId ?? null) : null,
      consigneeName: clean(data.consigneeName),
      consigneeTelephone: clean(data.consigneeTelephone),
      consigneeAddress: clean(data.consigneeAddress),
      freightAmount: owned(DeliveryMethod.LOGISTICS, data.freightAmount) ?? null,
      freightBearType: owned(DeliveryMethod.LOGISTICS, data.freightBearType) ?? null,
      remark: clean(data.remark),
      items
    } satisfies SaleShipmentCreateReqVO)
    message.success(t('common.createSuccess'))
    dialogVisible.value = false
    emit('success', res)
  } finally {
    formLoading.value = false
  }
}
</script>

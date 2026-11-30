<!-- 发运单行操作（列表与详情共用，按钮按状态与权限显示） -->
<template>
  <template v-if="row">
    <el-button
      v-if="row.status === ShipmentStatus.WAIT_LOAD"
      v-hasPermi="[SHIPMENT_PERMISSION.LOAD]"
      link
      type="primary"
      @click="emit('action', 'load', row)"
    >
      装车
    </el-button>
    <el-button
      v-if="row.status === ShipmentStatus.LOADED"
      v-hasPermi="[SHIPMENT_PERMISSION.SHIP]"
      link
      type="primary"
      @click="emit('action', 'ship', row)"
    >
      发运
    </el-button>
    <el-button
      v-if="canArrive(row)"
      v-hasPermi="[SHIPMENT_PERMISSION.NODE]"
      link
      type="primary"
      @click="emit('action', 'arrive', row)"
    >
      到达
    </el-button>
    <el-button
      v-if="canSign(row)"
      v-hasPermi="[SHIPMENT_PERMISSION.SIGN]"
      link
      type="primary"
      @click="emit('action', 'sign', row)"
    >
      签收
    </el-button>
    <el-button
      v-if="getEligibleNodeStatuses(row).length > 0"
      v-hasPermi="[SHIPMENT_PERMISSION.NODE]"
      link
      type="primary"
      @click="emit('action', 'node', row)"
    >
      节点
    </el-button>
    <el-button
      v-if="canUpdateWaybill(row)"
      v-hasPermi="[SHIPMENT_PERMISSION.UPDATE]"
      link
      type="primary"
      @click="emit('action', 'waybill', row)"
    >
      补录运单号
    </el-button>
    <el-button
      v-if="canUpdateReturnNo(row)"
      v-hasPermi="[SHIPMENT_PERMISSION.UPDATE]"
      link
      type="primary"
      @click="emit('action', 'returnNo', row)"
    >
      退货单号
    </el-button>
    <el-button
      v-if="canCancel(row)"
      v-hasPermi="[SHIPMENT_PERMISSION.CANCEL]"
      link
      type="danger"
      @click="emit('action', 'cancel', row)"
    >
      取消
    </el-button>
  </template>
</template>

<script setup lang="ts">
import type { SaleShipmentVO } from '@/api/erp/sale/shipment'
import { ShipmentStatus, SHIPMENT_PERMISSION } from './constants'
import {
  canArrive,
  canCancel,
  canSign,
  canUpdateReturnNo,
  canUpdateWaybill,
  getEligibleNodeStatuses
} from './helpers'

/** 发运单行操作 */
defineOptions({ name: 'ErpSaleShipmentActionButtons' })

defineProps<{
  row?: SaleShipmentVO | null
}>()
const emit = defineEmits<{
  (e: 'action', action: string, row: SaleShipmentVO): void
}>()
</script>

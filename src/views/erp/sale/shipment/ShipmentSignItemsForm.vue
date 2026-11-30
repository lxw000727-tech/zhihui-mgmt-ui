<!-- 签收明细编辑（本次签收 / 本次拒收为增量，可由签收登记与签收类节点共用） -->
<template>
  <div>
    <el-row class="mb-10px" justify="end">
      <el-button type="primary" plain size="small" @click="handleFillAllSigned">
        <Icon icon="ep:check" class="mr-5px" /> 余量全部签收
      </el-button>
    </el-row>
    <el-table :data="items" :stripe="true" show-summary :summary-method="getSummaries">
      <el-table-column label="序号" type="index" align="center" width="60" />
      <el-table-column label="产品名称" min-width="160" prop="productName" />
      <el-table-column label="发运数量" align="right" width="100">
        <template #default="{ row }">{{ erpCountInputFormatter(row.count) }}</template>
      </el-table-column>
      <el-table-column label="已签收" align="right" width="100">
        <template #default="{ row }">{{ erpCountInputFormatter(row.signedCount) }}</template>
      </el-table-column>
      <el-table-column label="已拒收" align="right" width="100">
        <template #default="{ row }">{{ erpCountInputFormatter(row.rejectedCount) }}</template>
      </el-table-column>
      <el-table-column label="未处理" align="right" width="100">
        <template #default="{ row }">{{ erpCountInputFormatter(getRemaining(row)) }}</template>
      </el-table-column>
      <el-table-column label="本次签收" prop="nowSigned" width="170">
        <template #default="{ row }">
          <el-input-number
            v-model="row.nowSigned"
            :min="0"
            :max="getRemaining(row)"
            :precision="2"
            :disabled="getRemaining(row) <= 0"
            controls-position="right"
            class="!w-100%"
          />
        </template>
      </el-table-column>
      <el-table-column label="本次拒收" prop="nowRejected" width="170">
        <template #default="{ row }">
          <el-input-number
            v-model="row.nowRejected"
            :min="0"
            :max="getRemaining(row)"
            :precision="2"
            :disabled="getRemaining(row) <= 0"
            controls-position="right"
            class="!w-100%"
          />
        </template>
      </el-table-column>
      <el-table-column label="备注" min-width="180">
        <template #default="{ row }">
          <el-input v-model.trim="row.remark" placeholder="拒收时必填原因" />
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { erpCountInputFormatter, getSumValue } from '@/utils'
import type { SaleShipmentSignItemReqVO } from '@/api/erp/sale/shipment'
import type { ShipmentSignItemRowVO } from './types'

/** 签收明细编辑 */
defineOptions({ name: 'ErpSaleShipmentSignItemsForm' })

const props = defineProps<{
  items: ShipmentSignItemRowVO[]
}>()

/** 剩余未处理数量 */
const getRemaining = (row: ShipmentSignItemRowVO) => {
  const remaining =
    Number(row.count ?? 0) - Number(row.signedCount ?? 0) - Number(row.rejectedCount ?? 0)
  return Math.max(remaining, 0)
}

/** 余量全部签收 */
const handleFillAllSigned = () => {
  props.items.forEach((row) => {
    row.nowSigned = getRemaining(row)
    row.nowRejected = 0
  })
}

/** 合计 */
const getSummaries = (param: SummaryMethodProps) => {
  const { columns, data } = param
  const sums: string[] = []
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    const sumProps = ['count', 'signedCount', 'rejectedCount', 'nowSigned', 'nowRejected']
    // 「未处理」为计算列无 prop，按剩余量求和
    if (sumProps.includes(column.property)) {
      sums[index] = erpCountInputFormatter(
        getSumValue(data.map((item: ShipmentSignItemRowVO) => item[column.property] ?? 0))
      )
    } else {
      sums[index] = ''
    }
  })
  return sums
}

/**
 * 校验：返回错误信息，通过返回 null
 * 规则与后端 doSign 一致：非负、最多两位小数、累计不超发运数量；完成时每行必须签收+拒收=发运数量且拒收行必填原因
 */
const validate = (finish: boolean): string | null => {
  let anyInput = false
  for (const row of props.items) {
    const nowSigned = Number(row.nowSigned ?? 0)
    const nowRejected = Number(row.nowRejected ?? 0)
    const name = row.productName ? `「${row.productName}」` : `明细 ${row.itemId}`
    if (nowSigned < 0 || nowRejected < 0) {
      return `${name}本次签收/拒收数量不能为负`
    }
    if (
      Math.round(nowSigned * 100) !== nowSigned * 100 ||
      Math.round(nowRejected * 100) !== nowRejected * 100
    ) {
      return `${name}本次签收/拒收数量最多保留两位小数`
    }
    if (nowSigned + nowRejected > getRemaining(row)) {
      return `${name}本次签收与拒收之和不能超过未处理数量 ${erpCountInputFormatter(getRemaining(row))}`
    }
    if (nowSigned > 0 || nowRejected > 0) {
      anyInput = true
    }
    if (finish) {
      const signed = Number(row.signedCount ?? 0) + nowSigned
      const rejected = Number(row.rejectedCount ?? 0) + nowRejected
      if (Math.abs(signed + rejected - Number(row.count ?? 0)) > 1e-6) {
        return `${name}尚未处理完毕，不能完成签收（未处理 ${erpCountInputFormatter(getRemaining(row) - nowSigned - nowRejected)}）`
      }
      if (rejected > 0 && !row.remark?.trim()) {
        return `${name}存在拒收数量，请填写拒收原因（备注）`
      }
    }
  }
  // 未点「完成」时必须有本次登记数量，与后端零增量拒绝同口径：签收/拒收增量全部为 0（只改备注）不算一次登记；
  // 点「完成」时允许仅做收尾（各行此前已登记完）
  if (!anyInput && !finish) {
    return '未开启「完成签收」时，本次签收或拒收增量不能全部为 0（仅填写备注不算登记）'
  }
  return null
}

/** 组装请求明细：完成时全量提交；否则仅提交本次有数量或填写了备注的行 */
const buildItems = (finish: boolean): SaleShipmentSignItemReqVO[] => {
  return props.items
    .filter(
      (row) =>
        finish ||
        Number(row.nowSigned ?? 0) > 0 ||
        Number(row.nowRejected ?? 0) > 0 ||
        !!row.remark?.trim()
    )
    .map((row) => ({
      itemId: row.itemId,
      signedCount: Number(row.nowSigned ?? 0),
      rejectedCount: Number(row.nowRejected ?? 0),
      remark: row.remark?.trim() || null
    }))
}

defineExpose({ validate, buildItems })
</script>

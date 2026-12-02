<!-- 拓普定制 · 库存标签打印（100mm × 60mm，一页一签） -->
<template>
  <Dialog v-model="dialogVisible" title="库存标签预览" width="520px" append-to-body>
    <div class="erp-label-sheet">
      <div class="erp-label-head">库存标签</div>
      <div class="erp-label-name">{{ payload?.name || '-' }}</div>
      <div class="erp-label-row">规格：{{ payload?.spec || '-' }}</div>
      <div class="erp-label-row">
        仓库：{{ payload?.warehouse || '-' }}
        <span class="erp-label-qty">
          数量：{{ formatCount(payload?.quantity) }} {{ payload?.unit || '' }}
        </span>
      </div>
      <div class="erp-label-barcode">
        <div class="erp-label-barcode__box">
          <span>条码占位</span>
          <strong>{{ payload?.code || '-' }}</strong>
        </div>
      </div>
    </div>
    <template #footer>
      <el-button type="primary" @click="handlePrint">打 印</el-button>
      <el-button @click="dialogVisible = false">关 闭</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
defineOptions({ name: 'ErpStockLabelDialog' })

interface LabelPayload {
  name: string
  spec?: string | null
  warehouse?: string | null
  quantity?: number | string | null
  unit?: string | null
  code?: string | null
}

const dialogVisible = ref(false)
const payload = ref<LabelPayload>()

const formatCount = (value?: number | string | null) =>
  Number(value || 0).toLocaleString('zh-CN', { maximumFractionDigits: 3 })

const open = (data: LabelPayload) => {
  payload.value = data
  dialogVisible.value = true
}
defineExpose({ open })

const handlePrint = () => window.print()
</script>

<style lang="scss" scoped>
.erp-label-sheet {
  width: 100mm;
  height: 60mm;
  padding: 4mm;
  margin: 0 auto;
  overflow: hidden;
  font-family: var(--ap-font-family);
  color: #000;
  background: #fff;
  border: 1px solid #d0d0d5;
  box-sizing: border-box;
}

.erp-label-head {
  margin-bottom: 1.5mm;
  font-size: 3.2mm;
  font-weight: 600;
  letter-spacing: 0.5mm;
  text-align: center;
}

.erp-label-name {
  display: -webkit-box;
  overflow: hidden;
  font-size: 4.2mm;
  font-weight: 700;
  line-height: 1.25;
  word-break: break-all;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.erp-label-row {
  display: flex;
  margin-top: 1.2mm;
  overflow: hidden;
  font-size: 2.8mm;
  line-height: 1.2;
  text-overflow: ellipsis;
  white-space: nowrap;
  justify-content: space-between;
}

.erp-label-qty {
  margin-left: 4mm;
}

.erp-label-barcode {
  margin-top: 1.5mm;
}

.erp-label-barcode__box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 13mm;
  padding: 0 2mm;
  font-size: 2.6mm;
  border: 1px dashed #8e8e93;
}

.erp-label-barcode__box strong {
  font-size: 3.4mm;
  letter-spacing: 0.5mm;
}
</style>

<style lang="scss">
@media print {
  @page {
    margin: 4mm;
    size: 100mm 60mm;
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

  .el-overlay:has(.erp-label-sheet) {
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

  .erp-label-sheet {
    width: 90mm !important;
    height: 50mm !important;
    padding: 2mm !important;
    margin: 0 !important;
    border: none !important;
  }
}
</style>

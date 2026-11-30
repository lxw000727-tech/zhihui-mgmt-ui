<script lang="ts" setup>
/**
 * B2 共用组件演示页（仅 DEV 注册，不进生产路由）
 * 路由：/__demo/components —— 02 规范 S1–S11 / 03 清单组件的独立渲染验收，全部用本地假数据。
 */
import { reactive, ref } from 'vue'
import { ElButton, ElDatePicker, ElFormItem, ElInput, ElOption, ElSelect, ElTable, ElTableColumn, ElTag } from 'element-plus'
import { FilterBar } from '@/components/FilterBar'
import { ActiveFilterTags, type FilterTag } from '@/components/ActiveFilterTags'
import { TableToolbar } from '@/components/TableToolbar'
import { EmptyState } from '@/components/EmptyState'
import { ColumnSettings, type ColumnItem } from '@/components/ColumnSettings'
import { PageHeader } from '@/components/PageHeader'
import { RowActions, type RowAction } from '@/components/RowActions'
import { ApTimeline, type ApTimelineItem } from '@/components/ApTimeline'
import { SEMANTIC_CLASS, resolveSemantic } from '@/components/DictTag'

defineOptions({ name: 'ComponentsDemo' })

const expanded = ref(false)
const query = reactive({ keyword: '', status: undefined as string | undefined, customer: undefined as string | undefined, dateRange: [] as string[] })
const log = ref<string[]>([])
const handleQuery = () => log.value.unshift(`query: ${JSON.stringify(query)}`)
const resetQuery = () => {
  query.keyword = ''
  query.status = undefined
  query.customer = undefined
  query.dateRange = []
  handleQuery()
}

const tags = computed<FilterTag[]>(() => {
  const t: FilterTag[] = []
  if (query.keyword) t.push({ key: 'keyword', label: `关键字：${query.keyword}` })
  if (query.status) t.push({ key: 'status', label: `单据状态：${query.status}` })
  if (query.customer) t.push({ key: 'customer', label: `客户：${query.customer}` })
  if (query.dateRange.length === 2) t.push({ key: 'dateRange', label: `创建时间：${query.dateRange[0]} ~ ${query.dateRange[1]}` })
  return t
})
const removeTag = (key: string) => {
  ;(query as any)[key] = key === 'dateRange' ? [] : key === 'keyword' ? '' : undefined
  handleQuery()
}

const rows = Array.from({ length: 3 }, (_, i) => ({ id: i + 1, no: `XSDD2026113000000${i + 1}`, customer: ['特斯拉', '比亚迪', '蔚来'][i], amount: 1000 * (i + 1), status: ['已审核', '部分出库', '已取消'][i] }))
const emptyMode = ref(false)
const filteredEmpty = ref(false)
const columns: ColumnItem[] = [
  { key: 'no', label: '单号' },
  { key: 'customer', label: '客户' },
  { key: 'amount', label: '金额' },
  { key: 'status', label: '状态', visible: false }
]
const visibleKeys = ref<string[]>(columns.map((c) => c.key).filter((k) => k !== 'status'))

const rowActions = (row: any): RowAction[] => [
  { label: '详情', onClick: () => log.value.unshift(`detail ${row.no}`) },
  { label: '编辑', onClick: () => log.value.unshift(`edit ${row.no}`) },
  { label: '审核', onClick: () => log.value.unshift(`audit ${row.no}`) },
  { label: '反审核', onClick: () => log.value.unshift(`unaudit ${row.no}`) },
  { label: '删除', type: 'danger', confirm: `确认删除 ${row.no}？`, onClick: () => log.value.unshift(`delete ${row.no}`) }
]

const semanticSamples = [
  { dictType: 'demo', value: '1', label: '草稿' },
  { dictType: 'demo', value: '2', label: '审核中' },
  { dictType: 'demo', value: '3', label: '部分出库' },
  { dictType: 'demo', value: '4', label: '已完成' },
  { dictType: 'demo', value: '5', label: '已取消' },
  { dictType: 'demo', value: '6', label: '已作废' },
  { dictType: 'demo', value: '7', label: '驳回' },
  { dictType: 'demo', value: '8', label: '超期' },
  { dictType: 'demo', value: '9', label: '未完成' }
]

const timeline = ref<ApTimelineItem[]>([
  { title: '制单', time: '2026-11-30 09:12', description: '张三 创建销售订单', status: 'done' },
  { title: '审核', time: '2026-11-30 09:40', description: '王强 审核通过', status: 'done' },
  { title: '发运中', time: '2026-11-30 10:05', status: 'active' },
  { title: '签收', status: 'draft' },
  { title: '异常节点', time: '2026-11-30 10:30', description: '承运商回单缺失，需人工介入', status: 'error' }
])
</script>

<template>
  <div class="demo-page">
    <PageHeader title="销售订单" subtitle="B2 共用组件演示 · 本地假数据 · 仅 DEV 可见">
      <template #extra>
        <ElButton plain @click="log.unshift('export')">导出</ElButton>
      </template>
    </PageHeader>

    <section class="demo-card">
      <FilterBar v-model:expanded="expanded" @submit="handleQuery">
        <template #keyword>
          <ElFormItem label="">
            <ElInput v-model="query.keyword" style="width: 320px" placeholder="单号 / 名称 / 关联单号" clearable />
          </ElFormItem>
        </template>
        <ElFormItem label="客户">
          <ElSelect v-model="query.customer" style="width: 240px" clearable placeholder="请选择">
            <ElOption label="特斯拉" value="特斯拉" />
            <ElOption label="比亚迪" value="比亚迪" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="单据状态">
          <ElSelect v-model="query.status" style="width: 240px" clearable placeholder="请选择">
            <ElOption label="已审核" value="已审核" />
            <ElOption label="部分出库" value="部分出库" />
            <ElOption label="已取消" value="已取消" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="创建时间">
          <ElDatePicker v-model="query.dateRange" type="daterange" style="width: 240px" value-format="YYYY-MM-DD" />
        </ElFormItem>
        <template #actions>
          <ElButton type="primary" native-type="submit">搜索</ElButton>
          <ElButton @click="resetQuery">重置</ElButton>
        </template>
        <template #advanced>
          <ElFormItem label="创建人">
            <ElSelect style="width: 240px" clearable placeholder="请选择" />
          </ElFormItem>
          <ElFormItem label="出库状态">
            <ElSelect style="width: 240px" clearable placeholder="请选择" />
          </ElFormItem>
        </template>
      </FilterBar>

      <ActiveFilterTags :tags="tags" @remove="removeTag" @clear="resetQuery" />

      <TableToolbar>
        <template #left>
          <ElButton type="danger" plain>批量删除</ElButton>
        </template>
        <ElButton type="primary" @click="log.unshift('create')">新增</ElButton>
        <template #aux>
          <ElButton plain>导出</ElButton>
          <ColumnSettings v-model="visibleKeys" storage-key="__demoComponents" :columns="columns" />
        </template>
      </TableToolbar>

      <ElTable :data="emptyMode ? [] : rows" border>
        <ElTableColumn v-if="visibleKeys.includes('no')" prop="no" label="单号" />
        <ElTableColumn v-if="visibleKeys.includes('customer')" prop="customer" label="客户" />
        <ElTableColumn v-if="visibleKeys.includes('amount')" prop="amount" label="金额" />
        <ElTableColumn v-if="visibleKeys.includes('status')" prop="status" label="状态" />
        <ElTableColumn label="操作" width="180" fixed="right">
          <template #default="{ row }"><RowActions :actions="rowActions(row)" /></template>
        </ElTableColumn>
        <template #empty>
          <EmptyState :filtered="filteredEmpty" show-create @clear="resetQuery" @create="log.unshift('create first')" />
        </template>
      </ElTable>
      <div class="demo-row">
        <ElButton size="small" @click="emptyMode = !emptyMode; filteredEmpty = false">{{ emptyMode ? '恢复数据' : '模拟空表' }}</ElButton>
        <ElButton v-if="emptyMode" size="small" @click="filteredEmpty = true">切到「筛选未命中」态</ElButton>
      </div>
    </section>

    <section class="demo-card">
      <h3>状态语义（DictTag 语义层，已取消/已作废归灰）</h3>
      <div class="demo-row">
        <template v-for="s in semanticSamples" :key="s.value">
          <ElTag v-if="resolveSemantic(s.dictType, s.value, s.label)" class="ap-status" :class="SEMANTIC_CLASS[resolveSemantic(s.dictType, s.value, s.label)!]">
            {{ s.label }} → {{ resolveSemantic(s.dictType, s.value, s.label) }}
          </ElTag>
          <ElTag v-else type="info">{{ s.label }} → null（沿用字典色）</ElTag>
        </template>
      </div>
    </section>

    <section class="demo-card">
      <h3>详情时间线（C8）</h3>
      <ApTimeline :items="timeline" />
    </section>

    <section class="demo-card">
      <h3>事件日志</h3>
      <pre class="demo-log">{{ log.join('\n') || '（空）' }}</pre>
    </section>
  </div>
</template>

<style lang="scss" scoped>
.demo-page {
  padding: 24px;
  background: var(--app-content-bg-color);
  min-height: 100vh;
}
.demo-card {
  background: #fff;
  border-radius: 14px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03);
}
.demo-card h3 {
  font-size: 14px;
  margin: 0 0 12px;
  color: #1d1d1f;
}
.demo-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-top: 12px;
}
.demo-log {
  margin: 0;
  font-size: 12px;
  max-height: 120px;
  overflow: auto;
}
</style>

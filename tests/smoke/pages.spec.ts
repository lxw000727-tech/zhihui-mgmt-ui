import { expect, test } from '@playwright/test'

const pages = [
  { name: '工作台', path: '/workbench/home', selector: '.wb-kpi' },
  { name: '销售订单', path: '/sales/business/order', selector: '.el-table' },
  { name: '发运单', path: '/sales/business/shipment', selector: '.el-table' },
  { name: '采购订单', path: '/purchase/business/order', selector: '.el-table' },
  { name: '采购入库', path: '/warehouse/inbound/in', selector: '.el-table' },
  { name: '销售出库', path: '/warehouse/outbound/out', selector: '.el-table' },
  { name: '产品库存', path: '/warehouse/query/stock', selector: '.el-table' },
  { name: '生产工单', path: '/production/execution/work-order', selector: '.el-table' },
  { name: '生产排产', path: '/production/cal/task', selector: '.el-table, .el-calendar' },
  { name: '来料检验', path: '/quality/inspection/iqc', selector: '.el-table' },
  { name: '发票管理', path: '/finance/invoice', selector: '.el-table' },
  { name: '收款单', path: '/finance/receipt', selector: '.el-table' },
  { name: '用户管理', path: '/system/account/user', selector: '.el-table' },
  { name: '小普智询', path: '/ai/chat', selector: 'body:has-text("小普智询")' },
  { name: '待办任务', path: '/office/bpm/task/todo', selector: '.el-table' },
  { name: '库存对账差异', path: '/warehouse/query/stock-recon', selector: '.el-table' }
]

for (const item of pages) {
  test(`关键页面：${item.name}`, async ({ page }) => {
    const consoleErrors: string[] = []
    page.on('console', (msg) => {
      // 第三方图标 CDN 断连会报 Failed to load resource，不属于应用错误；仅统计本机/应用 console error
      const location = msg.location().url || ''
      const external =
        location &&
        !location.startsWith('http://localhost') &&
        !location.startsWith('http://127.0.0.1')
      if (msg.type() === 'error' && !external) consoleErrors.push(msg.text().slice(0, 300))
    })

    await page.goto(item.path)
    await expect(page.locator(item.selector).first()).toBeVisible({ timeout: 20_000 })
    await page.waitForTimeout(800)

    await expect(page.locator('.el-message--error')).toHaveCount(0)
    expect(consoleErrors, `console errors on ${item.path}`).toEqual([])
  })
}

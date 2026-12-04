import { smokePassword } from './credentials'
import { expect, test } from '@playwright/test'

test('库存对账差异：列表、批次筛选与空态', async ({ page }) => {
  await page.goto('/warehouse/query/stock-recon')
  await expect(page.locator('.el-table')).toBeVisible()
  const total = page.locator('.el-pagination__total')
  await expect(total).toHaveText(/共 \d+ 条/)
  const totalText = await total.innerText()
  const totalCount = Number(totalText.match(/\d+/)?.[0] || 0)
  expect(totalCount).toBeGreaterThan(0)
  await expect(page.locator('.el-table__body')).toContainText('数量对账')

  // 用当前首行批次做精确筛选，避免测试依赖固定批次/固定记录数
  const firstRow = page.locator('.el-table__body tr').first()
  const batchNo = (await firstRow.locator('td').first().innerText()).trim()
  expect(batchNo).not.toEqual('')
  await page.getByPlaceholder('请输入批次号').fill(batchNo)
  await page.getByRole('button', { name: '搜索' }).click()
  await expect(page.locator('.el-table__body tr').first()).toBeVisible()
  const filteredRows = page.locator('.el-table__body tr')
  const filteredCount = await filteredRows.count()
  expect(filteredCount).toBeGreaterThan(0)
  for (let i = 0; i < filteredCount; i++) {
    await expect(filteredRows.nth(i)).toContainText(batchNo)
  }

  await page.getByPlaceholder('请输入批次号').fill('NO-SUCH-BATCH')
  await page.getByRole('button', { name: '搜索' }).click()
  await expect(page.locator('.el-table__empty-text')).toHaveText('暂无数据')
})

test('产品库存可进入对账差异页', async ({ page }) => {
  await page.goto('/warehouse/query/stock')
  await page.getByRole('button', { name: /对账差异/ }).click()
  await expect(page).toHaveURL(/\/warehouse\/query\/stock-recon/)
  await expect(page.locator('.el-table')).toBeVisible()
})

test('对账处置操作按权限显隐', async ({ page, browser }) => {
  await page.goto('/warehouse/query/stock-recon')
  await expect(page.getByRole('columnheader', { name: '状态' })).toBeVisible()
  await expect(page.getByRole('columnheader', { name: '处置信息' })).toBeVisible()
  await expect(page.getByRole('columnheader', { name: '操作' })).toBeVisible()

  const baseURL = process.env.SMOKE_BASE_URL || 'http://localhost:8084'
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    storageState: { cookies: [], origins: [] }
  })
  const noPermPage = await context.newPage()
  await noPermPage.goto(`${baseURL}/login`)
  await noPermPage.getByPlaceholder('请输入用户名').fill('zhangwei')
  await noPermPage.getByPlaceholder('请输入密码').fill(smokePassword)
  await noPermPage.getByRole('button', { name: '登录' }).click()
  await noPermPage.waitForURL((url) => !url.pathname.includes('/login'))
  await noPermPage.goto(`${baseURL}/warehouse/query/stock-recon`)
  await expect(noPermPage.getByRole('columnheader', { name: '状态' })).toBeVisible()
  await expect(noPermPage.getByRole('button', { name: '确认', exact: true })).toHaveCount(0)
  await expect(noPermPage.getByRole('button', { name: '忽略', exact: true })).toHaveCount(0)
  await expect(noPermPage.getByRole('columnheader', { name: '操作' })).toHaveCount(0)
  await context.close()
})

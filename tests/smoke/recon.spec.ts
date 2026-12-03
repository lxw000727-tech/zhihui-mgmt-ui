import { expect, test } from '@playwright/test'

test('库存对账差异：列表、批次筛选与空态', async ({ page }) => {
  await page.goto('/warehouse/query/stock-recon')
  await expect(page.locator('.el-table')).toBeVisible()
  const total = page.locator('.el-pagination__total')
  await expect(total).toHaveText(/共 \d+ 条/)
  const totalText = await total.innerText()
  const totalCount = Number(totalText.match(/\d+/)?.[0] || 0)
  expect(totalCount).toBeGreaterThan(0)
  await expect(page.locator('.el-table__body')).toContainText('台账值')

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

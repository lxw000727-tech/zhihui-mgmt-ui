import { expect, test } from '@playwright/test'

test('库存对账差异：列表、批次筛选与空态', async ({ page }) => {
  await page.goto('/warehouse/query/stock-recon')
  await expect(page.locator('.el-table')).toBeVisible()
  await expect(page.locator('.el-pagination__total')).toHaveText(/共 1 条/)
  await expect(page.locator('.el-table__body')).toContainText('20261203012637781')
  await expect(page.locator('.el-table__body')).toContainText('台账值')

  await page.getByPlaceholder('请输入批次号').fill('20261203012637781')
  await page.getByRole('button', { name: '搜索' }).click()
  await expect(page.locator('.el-table__body tr')).toHaveCount(1)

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

import { expect, test } from '@playwright/test'

test('销售订单打印预览有内容', async ({ page }) => {
  await page.goto('/sales/business/order')
  await page.locator('.el-table__body tr').first().getByRole('button', { name: '详情' }).click()
  const detail = page.locator('.el-dialog').filter({ hasText: '订单产品清单' }).last()
  await expect(detail).toBeVisible()
  await detail.getByRole('button', { name: /打\s*印/ }).click()
  const sheet = page.locator('.sale-print-sheet').last()
  await expect(sheet).toBeVisible()
  await expect(sheet).toContainText('销售订单')
  await expect(sheet).toContainText('合计')
})

test('采购订单打印预览有内容', async ({ page }) => {
  await page.goto('/purchase/business/order')
  await page.locator('.el-table__body tr').first().getByRole('button', { name: '详情' }).click()
  const detail = page.locator('.el-dialog').filter({ hasText: '订单产品清单' }).last()
  await expect(detail).toBeVisible()
  await detail.getByRole('button', { name: /打\s*印/ }).click()
  const sheet = page.locator('.erp-print-sheet').last()
  await expect(sheet).toBeVisible()
  await expect(sheet).toContainText('采购订单')
  await expect(sheet).toContainText('合计')
})

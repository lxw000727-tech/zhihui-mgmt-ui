import { smokePassword } from './credentials'
import { expect, test } from '@playwright/test'

const API_BASE = process.env.SMOKE_API_URL || 'http://localhost:48085/admin-api'

test('AI 起草入口可达', async ({ page }) => {
  await page.goto('/sales/business/order')
  const button = page.getByRole('button', { name: /AI 起草/ })
  await expect(button).toBeVisible()
  await button.click()
  await expect(page.locator('.el-dialog').filter({ hasText: 'AI 起草销售订单' })).toBeVisible()
  await expect(page.getByPlaceholder(/例如：给比亚迪/)).toBeVisible()
})

test('AI 草稿预填页渲染且改动标记可回退', async ({ page, request }) => {
  const login = await request.post(`${API_BASE}/system/auth/login`, {
    headers: { 'tenant-id': '1' },
    data: { username: 'admin', password: smokePassword }
  })
  const token = (await login.json())?.data?.accessToken
  expect(token).toBeTruthy()

  const remark = `冒烟${Date.now()}`
  const content = `给比亚迪汽车工业有限公司下10个涤纶短纤 1.5D×38mm，单价100元，备注${remark}`
  const created = await request.post(`${API_BASE}/ai/sale-order/draft/create`, {
    headers: { 'tenant-id': '1', Authorization: `Bearer ${token}` },
    data: { content }
  })
  const draft = (await created.json())?.data
  expect(draft?.id).toBeTruthy()

  await page.goto('/sales/business/order')
  await page.getByRole('button', { name: /我的草稿/ }).click()
  const listDialog = page.locator('.el-dialog').filter({ hasText: '我的草稿' }).last()
  const draftRow = listDialog.locator('.el-table__body tr').filter({ hasText: remark })
  await expect(draftRow).toBeVisible({ timeout: 10_000 })
  await expect(draftRow).toContainText('草稿')
  await draftRow.getByRole('button', { name: '继续编辑' }).click()

  const form = page.locator('.el-dialog').filter({ hasText: 'AI 草稿已预填' }).last()
  await expect(form).toBeVisible({ timeout: 15_000 })
  await expect(form).toContainText('比亚迪汽车工业有限公司')
  await expect(form).toContainText('涤纶短纤 1.5D×38mm')
  await expect(form.locator('input[role="spinbutton"]').first()).toHaveValue('10.000')

  const count = form.locator('input[role="spinbutton"]').first()
  await count.fill('12')
  await count.blur()
  await expect(form.locator('.ai-draft-modified')).toHaveCount(1)
  await count.fill('10')
  await count.blur()
  await expect(form.locator('.ai-draft-modified')).toHaveCount(0)
})

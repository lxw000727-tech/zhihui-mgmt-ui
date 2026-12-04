import { smokePassword } from './credentials'
import { expect, test } from '@playwright/test'

test('AI 可观测页可达且关键区域渲染', async ({ page }) => {
  await page.goto('/ai/console/model')
  await expect(page.getByRole('button', { name: /AI 可观测/ })).toBeVisible()

  await page.goto('/ai-audit/daily')
  await expect(page.getByText('AI 可观测', { exact: true }).first()).toBeVisible()
  await expect(page.getByText('区间总调用')).toBeVisible()
  await expect(page.getByText('未采集指标（接口如实声明，页面不展示为 0）')).toBeVisible()
  await expect(page.locator('.el-table')).toBeVisible()
  await expect(page.locator('.el-notification')).toHaveCount(0)
  await expect(page.locator('.el-message--error')).toHaveCount(0)
})

test('非超管直达 AI 可观测为友好 403 空态', async ({ browser }) => {
  const baseURL = process.env.SMOKE_BASE_URL || 'http://localhost:8084'
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    storageState: { cookies: [], origins: [] }
  })
  const page = await context.newPage()
  await page.goto(`${baseURL}/login`)
  await page.getByPlaceholder('请输入用户名').fill('zhangwei')
  await page.getByPlaceholder('请输入密码').fill(smokePassword)
  await page.getByRole('button', { name: '登录' }).click()
  await page.waitForURL((url) => !url.pathname.includes('/login'))
  await page.goto(`${baseURL}/ai-audit/daily`)
  await expect(page.getByText('无权查看 AI 可观测数据')).toBeVisible()
  await expect(page.locator('.el-notification')).toHaveCount(0)
  await expect(page.locator('.el-message--error')).toHaveCount(0)
  await context.close()
})

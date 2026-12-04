import { smokePassword } from './credentials'
import { expect, test as setup } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const authFile = 'tests/.auth/admin.json'

setup('admin 登录并保存会话', async ({ page }) => {
  fs.mkdirSync(path.dirname(authFile), { recursive: true })
  await page.goto('/login')
  await page.getByPlaceholder('请输入用户名').fill('admin')
  await page.getByPlaceholder('请输入密码').fill(smokePassword)
  await page.getByRole('button', { name: '登录' }).click()
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 })
  await expect(page.locator('.ap-sidebar')).toBeVisible()
  await page.context().storageState({ path: authFile })
})

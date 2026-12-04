import { smokePassword } from './credentials'
import { expect, test } from '@playwright/test'

test.use({ storageState: { cookies: [], origins: [] } })

const accounts = [
  {
    user: 'admin',
    present: ['销售管理', '仓储管理', '系统管理'],
    absent: ['商城', '会员中心', '支付管理']
  },
  {
    user: 'zhangwei',
    present: ['销售管理', '仓储管理', '首页'],
    absent: ['生产制造', '质量管理', '系统管理']
  },
  {
    user: 'wangfang',
    present: ['销售管理', '采购管理', '仓储管理'],
    absent: ['财务管理', '质量管理', '系统管理']
  },
  {
    user: 'zhouhui',
    present: ['销售管理', '财务管理', '人力资源'],
    absent: ['生产制造', '仓储管理', '系统管理']
  },
  {
    user: 'luodan',
    present: ['协同办公', '人力资源', '首页'],
    absent: ['销售管理', '采购管理', '仓储管理']
  }
]

for (const account of accounts) {
  test(`${account.user} 登录成功且菜单符合权限`, async ({ page }) => {
    await page.goto('/login')
    await page.getByPlaceholder('请输入用户名').fill(account.user)
    await page.getByPlaceholder('请输入密码').fill(smokePassword)
    await page.getByRole('button', { name: '登录' }).click()
    await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 })

    const sidebar = page.locator('.ap-sidebar')
    await expect(sidebar).toBeVisible()
    await expect(sidebar).toContainText(account.present[0])
    for (const menu of account.present) await expect(sidebar).toContainText(menu)
    for (const menu of account.absent) await expect(sidebar).not.toContainText(menu)
  })
}

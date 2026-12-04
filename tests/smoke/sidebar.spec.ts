import { expect, test } from '@playwright/test'

test('侧栏三档宽度与发票搜索链', async ({ page }) => {
  await page.goto('/workbench/home')
  await expect(page.locator('.ap-sidebar')).toBeVisible()

  for (const [width, expected] of [
    [1366, 248],
    [1600, 272],
    [1920, 288]
  ] as const) {
    await page.setViewportSize({ width, height: 900 })
    await page.waitForTimeout(300)
    const actual = await page
      .locator('.ap-sidebar')
      .evaluate((el) => el.getBoundingClientRect().width)
    expect(Math.abs(actual - expected), `sidebar width @${width}`).toBeLessThanOrEqual(3)
  }

  await page.setViewportSize({ width: 1600, height: 900 })
  await page.getByPlaceholder('搜索菜单').fill('发票')
  await page.waitForTimeout(600)
  const text = await page.locator('.ap-sidebar').innerText()
  expect(text).toContain('财务管理')
  expect(text).toContain('发票管理')
  expect(text).not.toContain('销售管理')
  expect(text).not.toContain('采购管理')
})

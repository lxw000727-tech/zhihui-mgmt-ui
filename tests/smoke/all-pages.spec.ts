import { expect, test } from '@playwright/test'
import { allPages } from './all-pages.data'

/** 页面主区域：列表/表单/日历/空态/工作台/图表/聊天/流程设计器等常见根节点 */
const MAIN_CONTENT =
  '.el-table, .el-table-v2, .el-form, .el-calendar, .el-empty, .wb, .shortcut, .ai-chat, textarea, .bpmn-js, canvas, .el-descriptions, .el-timeline, .el-tree'

for (const item of allPages) {
  test(`全量页面：${item.chain} [${item.path}]`, async ({ page }) => {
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

    await page.goto(item.path, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(900)
    await page
      .waitForFunction(
        (selector) =>
          [...document.querySelectorAll(selector)].some((el) => (el as HTMLElement).offsetParent),
        MAIN_CONTENT,
        { timeout: 10_000 }
      )
      .catch(() => {})
    await page.waitForTimeout(600)

    await expect(page.locator('.el-message--error')).toHaveCount(0)
    const visible = await page.evaluate(
      (selector) =>
        [...document.querySelectorAll(selector)].some((el) => (el as HTMLElement).offsetParent),
      MAIN_CONTENT
    )
    expect(visible, `主区域未渲染：${item.path}`).toBe(true)
    expect(consoleErrors, `console error on ${item.path}`).toEqual([])
  })
}

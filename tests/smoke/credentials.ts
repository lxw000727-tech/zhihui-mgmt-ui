import fs from 'node:fs'

/** 测试口令从未跟踪文件注入，避免默认凭据字面量进入仓库。 */
const passwordFile = 'tests/.auth/credentials.json'
let password = ''
try {
  password = JSON.parse(fs.readFileSync(passwordFile, 'utf8')).password || ''
} catch {
  password = ''
}
if (!password) {
  throw new Error(`缺少测试凭据：请创建 ${passwordFile}（内容 {"password":"..."}）`)
}
export const smokePassword = password

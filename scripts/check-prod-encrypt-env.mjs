#!/usr/bin/env node
/**
 * 生产构建前门禁：接口加密相关环境变量不得仍为上游公开默认值。
 *
 * 仅在 build:prod 前置执行（package.json 接线），其他构建模式不受影响。
 *
 * 取值口径：只读取仓库跟踪的 `.env` 与 `.env.prod`（避免本机未跟踪的 .env.local
 * 掩盖生产默认值问题），并允许命令行环境变量（VITE_*）覆盖。
 *
 * 判定：VITE_APP_API_ENCRYPT_ENABLE === 'true' 时，REQUEST_KEY / RESPONSE_KEY
 * 必须存在且不是仓库内公开占位值，否则构建直接失败。脚本不打印任何密钥内容。
 */
import fs from 'node:fs'
import path from 'node:path'

const PLACEHOLDERS = {
  VITE_APP_API_ENCRYPT_REQUEST_KEY: ['PLEASE_REPLACE_WITH_REAL_KEY_000', ''],
  VITE_APP_API_ENCRYPT_RESPONSE_KEY: ['PLEASE_REPLACE_WITH_REAL_KEY_111', '']
}

/** 最小 .env 解析：KEY=VALUE，支持 # 注释与成对引号 */
const parseEnvFile = (file) => {
  const result = {}
  if (!fs.existsSync(file)) return result
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const index = line.indexOf('=')
    if (index <= 0) continue
    const key = line.slice(0, index).trim()
    let value = line.slice(index + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    result[key] = value
  }
  return result
}

const root = process.cwd()
const env = {
  ...parseEnvFile(path.join(root, '.env')),
  ...parseEnvFile(path.join(root, '.env.prod'))
}
for (const [key, value] of Object.entries(process.env)) {
  if (key.startsWith('VITE_')) {
    env[key] = value
  }
}

const enabled = String(env.VITE_APP_API_ENCRYPT_ENABLE || '').toLowerCase() === 'true'
if (!enabled) {
  console.log('[prod-gate] VITE_APP_API_ENCRYPT_ENABLE 非 true，跳过加密密钥默认值检查。')
  process.exit(0)
}

const failures = []
for (const [key, defaults] of Object.entries(PLACEHOLDERS)) {
  const value = String(env[key] || '').trim()
  if (defaults.includes(value)) {
    failures.push(`${key} 仍为上游公开占位值（${value || '空'}）`)
  }
}

if (failures.length > 0) {
  console.error('\n[prod-gate] 生产构建被拦截：接口加密密钥必须覆盖为环境专属值。')
  failures.forEach((item) => console.error(`  - ${item}`))
  console.error(
    '\n请在构建环境中设置 VITE_APP_API_ENCRYPT_REQUEST_KEY / VITE_APP_API_ENCRYPT_RESPONSE_KEY，' +
      '不要使用仓库内公开占位值；本检查不打印密钥内容。\n'
  )
  process.exit(1)
}

console.log('[prod-gate] 接口加密密钥检查通过（非公开默认值）。')
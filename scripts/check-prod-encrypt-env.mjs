#!/usr/bin/env node
/**
 * 生产构建前置门禁 + 产物复扫。
 *
 * 扫描最终解析后的环境变量（.env -> .env.local -> .env.prod -> .env.prod.local，process env 覆盖），
 * 生产构建命中 localhost/127.0.0.1、演示租户 100、默认登录凭据、公开 AES 占位值任一即失败。
 * build:prod 构建完成后再以 --dist 复扫输出目录。
 *
 * 本脚本不打印任何密钥内容，只打印命中的键名/规则。
 */
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const args = process.argv.slice(2)
const distMode = args.includes('--dist')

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

const env = {
  ...parseEnvFile(path.join(root, '.env')),
  ...parseEnvFile(path.join(root, '.env.local')),
  ...parseEnvFile(path.join(root, '.env.prod')),
  ...parseEnvFile(path.join(root, '.env.prod.local'))
}
for (const [key, value] of Object.entries(process.env)) {
  if (key.startsWith('VITE_')) env[key] = value
}

const AES_KEYS = {
  VITE_APP_API_ENCRYPT_REQUEST_KEY: ['PLEASE_REPLACE_WITH_REAL_KEY_000', ''],
  VITE_APP_API_ENCRYPT_RESPONSE_KEY: ['PLEASE_REPLACE_WITH_REAL_KEY_111', '']
}
const DEFAULT_CREDENTIAL_KEYS = [
  'VITE_APP_DEFAULT_LOGIN_USERNAME',
  'VITE_APP_DEFAULT_LOGIN_PASSWORD',
  'VITE_APP_DEFAULT_LOGIN_TENANT'
]

const failures = []

if (!distMode) {
  // AES：启用时必须使用非空的本地真实值；不打印值
  if (String(env.VITE_APP_API_ENCRYPT_ENABLE || '').toLowerCase() === 'true') {
    for (const [key, defaults] of Object.entries(AES_KEYS)) {
      if (defaults.includes(String(env[key] || '').trim())) {
        failures.push(`${key} 仍为空/公开占位值`)
      }
    }
  }

  // 默认登录凭据不得在生产环境生效
  for (const key of DEFAULT_CREDENTIAL_KEYS) {
    if (String(env[key] || '').trim()) failures.push(`${key} 仍配置了默认登录值`)
  }

  // 演示租户
  if (String(env.VITE_APP_TENANT_ID || '').trim() === '100') {
    failures.push('VITE_APP_TENANT_ID 仍指向演示租户 100')
  }

  // 环境变量中的本机地址/默认口令
  for (const [key, raw] of Object.entries(env)) {
    const value = String(raw || '')
    if (/localhost|127\.0\.0\.1/i.test(value)) {
      failures.push(`${key} 含本机地址`)
    }
    if (/admin123|123456|PLEASE_REPLACE_WITH_REAL_KEY_/i.test(value)) {
      failures.push(`${key} 含默认口令/公开占位字面量`)
    }
  }
} else {
  const outDir = env.VITE_OUT_DIR || 'dist-prod'
  const target = path.join(root, outDir)
  const scan = (dir) => {
    if (!fs.existsSync(dir)) return
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        scan(full)
        continue
      }
      if (!/\.(js|css|html|json|svg|txt)$/i.test(entry.name)) continue
      const text = fs.readFileSync(full, 'utf8')
      const hits = []
      // 只匹配带端口的本机地址，避免第三方库中的示例/兜底字符串（如 axios 的
      // `window.location.href || 'http://localhost'`）造成永久误报。
      if (/(?:https?:\/\/)?(?:localhost|127\.0\.0\.1):\d+/i.test(text)) hits.push('本机地址')
      if (/["'](?:admin123|123456)["']|PLEASE_REPLACE_WITH_REAL_KEY_/i.test(text)) {
        hits.push('默认口令/公开占位')
      }
      if (/"VITE_APP_TENANT_ID"\s*:\s*"100"|VITE_APP_TENANT_ID["']?\s*[:=]\s*["']?100/i.test(text)) {
        hits.push('演示租户 100')
      }
      if (hits.length) failures.push(`${path.relative(root, full)} 含 ${[...new Set(hits)].join('、')}`)
    }
  }
  scan(target)
}

if (failures.length > 0) {
  console.error(`\n[prod-gate] 生产构建被拦截${distMode ? '（产物复扫）' : ''}：`)
  failures.slice(0, 30).forEach((item) => console.error(`  - ${item}`))
  if (failures.length > 30) console.error(`  ... 共 ${failures.length} 项`)
  process.exit(1)
}
console.log(`[prod-gate] ${distMode ? '产物复扫' : '环境变量'}通过：无本机地址/演示租户/默认凭据/公开占位。`)

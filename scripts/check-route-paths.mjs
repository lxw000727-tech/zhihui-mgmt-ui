#!/usr/bin/env node
/**
 * B3 静态校验：证明 src/router/pathConstants.ts 之外再无字面量 path 跳转
 *
 * 用法：node scripts/check-route-paths.mjs   （或 pnpm check:route-paths）
 * 退出码：0 = 通过；1 = 存在违规
 *
 * 规则：
 *  R1 精确值：字符串字面量等于 ROUTE_PATH 中任一常量值
 *  R2 前缀值：字符串字面量以某常量值开头并紧跟 ? 或 /（如 '/login?redirect='、'/redirect/…'）
 *  R3 导航上下文：
 *     R3-a  .push('/…') / .replace('/…') / next('/…') / { path: '/…' } / to="/…" / redirect: '/…'
 *     R3-b  startsWith('/x…')（路径前缀判断，参数须长于单个 '/'）
 *     R3-c  ROOT 特例：行内出现导航记号（router.push / next( / to= / redirect / location.href 等）
 *           且同一行出现 '/' 单字符字面量
 *
 * 设计说明：
 *  - '/' 既是 ROOT 路由，又是全站通用的路径分隔符 / 拼接基串（cron 表达式、文件名切分、
 *    pathResolve 基路径等约 90 处）。纯字符串相等匹配对它没有判别力，故 ROOT 不参与 R1/R2，
 *    只在 R3-c 以"导航上下文"识别；其余常量值具备唯一性，R1/R2 全量匹配。
 *  - 注释行不扫描；{ path: '/:…' } 为路由参数定义，不视为跳转。
 *  - 豁免（白名单，逐条注明理由）见 scripts/route-paths.whitelist.json
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.join(root, 'src')
const constantsFile = path.join(srcDir, 'router', 'pathConstants.ts')
const whitelistFile = path.join(root, 'scripts', 'route-paths.whitelist.json')

/* 1. 从常量模块提取值（按行正则，不执行 TS） */
const constantsSrc = fs.readFileSync(constantsFile, 'utf-8')
const pairs = [...constantsSrc.matchAll(/^\s+([A-Z_]+):\s*'([^']+)'/gm)].map((m) => ({ key: m[1], value: m[2] }))
if (!pairs.length) {
  console.error('✗ 未从 pathConstants.ts 提取到任何常量值')
  process.exit(1)
}
const SEPARATOR_VALUES = new Set(['/']) // 仅作分隔符语义的值，不参与 R1/R2
const distinctiveValues = pairs.filter((p) => !SEPARATOR_VALUES.has(p.value))
const rootValue = pairs.find((p) => p.key === 'ROOT')?.value ?? '/'

/* 2. 白名单 */
const whitelist = JSON.parse(fs.readFileSync(whitelistFile, 'utf-8'))
const isExempt = (rel) =>
  whitelist.exempt.some((e) => (e.type === 'dir' ? rel.startsWith(e.path) : rel === e.path))

/* 3. 扫描 */
const files = []
const walk = (dir) => {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name)
    if (ent.isDirectory()) {
      if (ent.name === 'node_modules') continue
      walk(full)
    } else if (/\.(vue|ts|tsx)$/.test(ent.name) && !ent.name.endsWith('.d.ts')) {
      files.push(full)
    }
  }
}
walk(srcDir)

const STR = /(['"`])([^'"`\n]*)\1/g
const COMMENT = /^\s*(\/\/|\*|\/\*)/
const NAV_TOKEN =
  /router\.(push|replace|resolve)\(|\.(push|replace)\(\s*(['"`]|\{)|\bnext\(|\bto\s*=\s*['"]|\bredirect\b|location\.(href|assign|replace)|\bhref\s*=/
const ROOT_LITERAL = new RegExp(`(['"\`])${rootValue.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\1`)
const R3 = [
  [/\.(push|replace)\(\s*['"`]\//g, '.push/replace 字面量 path'],
  [/\bnext\(\s*['"`]\//g, 'next 字面量 path'],
  [/\bpath:\s*['"`]\/(?!:)/g, '{ path: 字面量 }'],
  [/\bto\s*=\s*['"]\//g, 'to="字面量"'],
  [/\bredirect:\s*['"`]\//g, "redirect: '字面量'"],
  [/\.startsWith\(\s*['"`]\/[^/'"\s]/g, "startsWith('/x…')"]
]

const violations = []
const exemptHits = []
const stats = { R1: 0, R2: 0, R3: 0, exempt: 0, separatorLines: 0 }
for (const file of files) {
  const rel = path.relative(srcDir, file).replace(/\\/g, '/')
  if (rel === 'router/pathConstants.ts') continue // 单一来源本身
  const lines = fs.readFileSync(file, 'utf-8').split('\n')
  lines.forEach((line, i) => {
    if (COMMENT.test(line)) return
    const hits = []
    // R1 / R2（仅对具备唯一性的常量值）
    for (const m of line.matchAll(STR)) {
      const v = m[2]
      const exact = distinctiveValues.find((p) => p.value === v)
      if (exact) hits.push(`[R1] '${v}'（= ROUTE_PATH.${exact.key}）`)
      else {
        const base = distinctiveValues.find((p) => v.startsWith(p.value) && /^[?/]/.test(v.slice(p.value.length)))
        if (base) hits.push(`[R2] '${v}' 以 ROUTE_PATH.${base.key} 开头`)
      }
    }
    // R3-a / R3-b
    for (const [re, label] of R3) {
      if (re.test(line)) hits.push(`[R3] ${label}: ${line.trim().slice(0, 90)}`)
      re.lastIndex = 0
    }
    // R3-c ROOT 特例
    if (NAV_TOKEN.test(line) && ROOT_LITERAL.test(line)) {
      hits.push(`[R3] 导航上下文中的 ROOT 字面量 '${rootValue}': ${line.trim().slice(0, 90)}`)
    } else if (ROOT_LITERAL.test(line)) {
      stats.separatorLines++ // '/' 仅作分隔符 / 拼接基串的行，仅计数不判违规
    }
    for (const h of hits) {
      if (isExempt(rel)) {
        stats.exempt++
        exemptHits.push(`${rel}:${i + 1}  [豁免] ${h}`)
      } else {
        stats[h.slice(1, 3)]++
        violations.push(`${rel}:${i + 1}  ${h}`)
      }
    }
  })
}

console.log(`常量 ${pairs.length} 个（其中分隔符语义值 ${pairs.length - distinctiveValues.length} 个仅按导航上下文识别），扫描文件 ${files.length} 个`)
console.log(`'/' 仅作分隔符/拼接基串的行：${stats.separatorLines}（不视为跳转）`)
if (exemptHits.length) {
  console.log(`\n豁免命中 ${exemptHits.length} 处（理由见 scripts/route-paths.whitelist.json）：`)
  exemptHits.forEach((h) => console.log('  ' + h))
}
if (violations.length) {
  console.error(`\n✗ 违规 ${violations.length} 处（常量模块之外出现字面量 path 跳转；R1=${stats.R1} R2=${stats.R2} R3=${stats.R3}）：`)
  violations.forEach((v) => console.error('  ' + v))
  process.exit(1)
}
console.log('\n✓ 通过：常量模块之外无字面量 path 跳转（豁免项已逐条列明）')

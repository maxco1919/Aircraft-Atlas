import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const dataPath = path.join(root, 'src/data/aircraft.json')
const imageDir = path.join(root, 'public/images/planes')

const planes = JSON.parse(fs.readFileSync(dataPath, 'utf-8'))
const roles = new Set([
  'pioneer', 'fighter', 'interceptor', 'bomber', 'attack',
  'transport', 'airliner', 'recon', 'stealth',
])
const statuses = new Set(['service', 'retired', 'prototype', 'canceled'])
const tiers = new Set(['A', 'B', 'C'])
const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const errors = []
const seen = new Set()

const fail = (id, msg) => errors.push(`[${id}] ${msg}`)
const isNum = (v) => typeof v === 'number' && Number.isFinite(v)

planes.forEach((a, i) => {
  const id = a.id || `#${i}`
  if (!idPattern.test(id)) fail(id, 'id 必须为 kebab-case')
  if (seen.has(id)) fail(id, 'id 重复')
  seen.add(id)

  if (!a.name) fail(id, '缺少 name')
  if (!a.country) fail(id, '缺少 country')
  if (!roles.has(a.role)) fail(id, `role 非法: ${a.role}`)
  if (!statuses.has(a.status)) fail(id, `status 非法: ${a.status}`)
  if (!tiers.has(a.tier)) fail(id, `tier 非法: ${a.tier}`)
  if (!isNum(a.year) || a.year < 1903 || a.year > 2026) fail(id, 'year 超出 1903-2026')
  if (!isNum(a.performance?.maxSpeedKmh) || a.performance.maxSpeedKmh <= 0) fail(id, 'maxSpeedKmh 非法')
  if (!isNum(a.performance?.rangeKm) || a.performance.rangeKm <= 0) fail(id, 'rangeKm 非法')
  if (!isNum(a.performance?.ceilingM) || a.performance.ceilingM <= 0) fail(id, 'ceilingM 非法')
  if (!a.powerplant?.name) fail(id, '缺少 powerplant.name')
  if (!isNum(a.powerplant?.count) || a.powerplant.count <= 0) fail(id, 'powerplant.count 非法')
  if (!a.powerplant?.thrustKn && !a.powerplant?.powerHp) fail(id, 'powerplant 需有 thrustKn 或 powerHp')
  if (!isNum(a.weight?.emptyKg) || a.weight.emptyKg <= 0) fail(id, 'weight.emptyKg 非法')
  if (!isNum(a.weight?.maxTakeoffKg) || a.weight.maxTakeoffKg <= 0) fail(id, 'weight.maxTakeoffKg 非法')
  if (a.weight && a.weight.maxTakeoffKg < a.weight.emptyKg) fail(id, 'maxTakeoffKg 小于 emptyKg')
  if (!isNum(a.crew?.count) || a.crew.count <= 0) fail(id, 'crew.count 非法')
  if (!isNum(a.dimensions?.spanM) || a.dimensions.spanM <= 0) fail(id, 'dimensions.spanM 非法')
  if (!isNum(a.dimensions?.lengthM) || a.dimensions.lengthM <= 0) fail(id, 'dimensions.lengthM 非法')
  if (!Array.isArray(a.features) || a.features.length === 0) fail(id, 'features 至少一条')
  if (!a.image?.source || !a.image?.license) fail(id, 'image.source / license 必填')
  if (!Array.isArray(a.references) || a.references.length === 0) fail(id, 'references 至少一条')

  if (typeof a.image?.path === 'string' && a.image.path.startsWith('images/planes/')) {
    const file = path.join(imageDir, path.basename(a.image.path))
    if (!fs.existsSync(file)) fail(id, `本地图片不存在: ${path.relative(root, file)}`)
  }
})

if (errors.length) {
  console.error(`数据校验失败，共 ${errors.length} 个问题：`)
  errors.forEach((e) => console.error(' - ' + e))
  process.exit(1)
}

console.log(`数据校验通过：${planes.length} 架飞机`)

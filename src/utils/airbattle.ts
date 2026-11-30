import type { Aircraft, AircraftRole } from '../types/aircraft'
import { scoreAircraft } from './scoring'

export type ZoneId = 'clear' | 'cloud' | 'storm' | 'lowlevel' | 'sea'
export type Side = 'red' | 'blue'

export interface Zone {
  id: ZoneId
  name: string
  emoji: string
  desc: string
  attack: number
  evade: number
  agility: number
  tips: string[]
}

export const ZONES: Zone[] = [
  {
    id: 'clear', name: '万里晴空', emoji: '☀️',
    desc: '能见度极佳，雷达与目视搜索都占便宜，先发现先开火。',
    attack: 1.12, evade: 0.95, agility: 1.05,
    tips: ['火力 +12%（目视/雷达条件好）', '规避 -5%（无云层掩护）', '机动 +5%'],
  },
  {
    id: 'cloud', name: '厚重云层', emoji: '☁️',
    desc: '云中目视发现距离骤减，隐身与低可探测性机型更容易摸到近处。',
    attack: 0.9, evade: 1.12, agility: 0.95,
    tips: ['火力 -10%（目标易丢失）', '规避 +12%', '隐身战机额外 +15% 规避'],
  },
  {
    id: 'storm', name: '雷暴锋面', emoji: '⛈️',
    desc: '强对流让编队难以保持，导弹与机炮的命中率都明显下降。',
    attack: 0.85, evade: 1.05, agility: 0.75,
    tips: ['全局机动 -25%', '火力 -15%', '规避 +5%'],
  },
  {
    id: 'lowlevel', name: '低空山地', emoji: '⛰️',
    desc: '山谷里雷达遮蔽严重，攻击机可以贴地突防，高速战机反而施展不开。',
    attack: 1.05, evade: 0.95, agility: 0.8,
    tips: ['攻击机火力 +20%', '全局机动 -20%', '规避 -5%（地形限制机动）'],
  },
  {
    id: 'sea', name: '远洋海上', emoji: '🌊',
    desc: '没有备降机场，航程与滞空时间成为硬约束，重载机型更吃亏。',
    attack: 1, evade: 1, agility: 1,
    tips: ['航程低于 1500 km 的机型火力 -10%', '其余修正为中性的 1.0'],
  },
]

export function getZone(id: ZoneId): Zone {
  return ZONES.find((z) => z.id === id) ?? ZONES[0]
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))

export interface BattleUnit {
  uid: string
  side: Side
  plane: Aircraft
  attack: number
  evade: number
  agility: number
  initiative: number
  hp: number
  maxHp: number
  damageDealt: number
  kills: number
}

interface RoleMod {
  attack: number
  evade: number
}

function roleModifier(role: AircraftRole, zone: Zone): RoleMod {
  switch (role) {
    case 'stealth':
      return { attack: 1, evade: zone.id === 'cloud' ? 1.15 : 1.05 }
    case 'interceptor':
      return { attack: zone.id === 'clear' ? 1.15 : 1.02, evade: 1 }
    case 'attack':
      return { attack: zone.id === 'lowlevel' ? 1.2 : 1, evade: 0.98 }
    case 'bomber':
      return { attack: 1.1, evade: 0.85 }
    case 'airliner':
      return { attack: 0.55, evade: 0.8 }
    case 'transport':
    case 'recon':
      return { attack: 0.8, evade: 0.85 }
    case 'pioneer':
      return { attack: 0.7, evade: 0.9 }
    default:
      return { attack: 1, evade: 1 }
  }
}

export function createUnits(side: Side, planes: Aircraft[], zone: Zone): BattleUnit[] {
  return planes.map((plane) => {
    const s = scoreAircraft(plane)
    const mod = roleModifier(plane.role, zone)
    const rangePenalty = zone.id === 'sea' && plane.performance.rangeKm < 1500 ? 0.9 : 1
    return {
      uid: `${side}-${plane.id}`,
      side,
      plane,
      attack: Math.round(clamp(s.firepower * zone.attack * mod.attack * rangePenalty, 5, 130)),
      evade: Math.round(clamp((s.agility * 0.55 + s.speed * 0.45) * zone.evade * mod.evade, 5, 130)),
      agility: Math.round(clamp(s.agility * zone.agility, 5, 130)),
      initiative: Math.round(clamp(s.agility * 0.6 + s.speed * 0.4, 5, 130)),
      hp: 100,
      maxHp: 100,
      damageDealt: 0,
      kills: 0,
    }
  })
}

export interface BattleEvent {
  round: number
  type: 'fire' | 'hit' | 'miss' | 'destroy'
  attackerUid: string
  targetUid: string
  damage?: number
  targetHpAfter?: number
}

export interface BattleResult {
  zone: Zone
  units: BattleUnit[]
  events: BattleEvent[]
  hp: Record<string, number>
  winner: Side | 'draw'
  survivors: Record<Side, number>
  totalHp: Record<Side, number>
  avg: Record<Side, { attack: number; evade: number; agility: number }>
}

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function seedFrom(keys: string[]): number {
  let h = 2166136261
  for (const key of keys) {
    for (let i = 0; i < key.length; i += 1) {
      h ^= key.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
  }
  return h >>> 0
}

/** 同一套编队与空域会得到同一场空战，方便反复比较。 */
export function simulateBattle(
  redPlanes: Aircraft[],
  bluePlanes: Aircraft[],
  zoneId: ZoneId,
): BattleResult {
  const zone = getZone(zoneId)
  const units = [
    ...createUnits('red', redPlanes, zone),
    ...createUnits('blue', bluePlanes, zone),
  ]
  const hp: Record<string, number> = {}
  units.forEach((u) => { hp[u.uid] = u.hp })

  const events: BattleEvent[] = []
  const rng = mulberry32(
    seedFrom([...redPlanes.map((p) => p.id), ...bluePlanes.map((p) => p.id), zoneId]),
  )
  const maxRounds = 10
  const alive = (side?: Side) =>
    units.filter((u) => hp[u.uid] > 0 && (side ? u.side === side : true))

  for (let round = 1; round <= maxRounds; round += 1) {
    // 空战先手由速度与机动决定的「占位」决定，双方混合排序
    const order = [...alive()].sort((a, b) => b.initiative - a.initiative)
    for (const attacker of order) {
      if (hp[attacker.uid] <= 0) continue
      const enemies = alive(attacker.side === 'red' ? 'blue' : 'red')
      if (enemies.length === 0) break

      // 优先咬住血量最低的目标，模拟集火与补刀
      enemies.sort((a, b) => hp[a.uid] - hp[b.uid])
      const target = enemies[Math.floor(rng() * Math.min(2, enemies.length))]

      events.push({ round, type: 'fire', attackerUid: attacker.uid, targetUid: target.uid })

      const hitChance = clamp(
        0.46 + (attacker.attack - target.evade) / 620 + (attacker.agility - target.agility) / 500,
        0.22,
        0.94,
      )

      if (rng() < hitChance) {
        const raw = attacker.attack * 0.36 * (1 - target.evade / 300) * (0.85 + rng() * 0.3)
        const damage = Math.max(3, Math.round(raw))
        const after = Math.max(0, hp[target.uid] - damage)
        hp[target.uid] = after
        attacker.damageDealt += damage
        events.push({
          round, type: 'hit', attackerUid: attacker.uid, targetUid: target.uid,
          damage, targetHpAfter: after,
        })
        if (after === 0) {
          attacker.kills += 1
          events.push({ round, type: 'destroy', attackerUid: attacker.uid, targetUid: target.uid })
        }
      } else {
        events.push({ round, type: 'miss', attackerUid: attacker.uid, targetUid: target.uid })
      }
    }
    if (alive('red').length === 0 || alive('blue').length === 0) break
  }

  const redAlive = alive('red')
  const blueAlive = alive('blue')
  const totalHp: Record<Side, number> = {
    red: units.filter((u) => u.side === 'red').reduce((sum, u) => sum + hp[u.uid], 0),
    blue: units.filter((u) => u.side === 'blue').reduce((sum, u) => sum + hp[u.uid], 0),
  }

  let winner: Side | 'draw'
  if (redAlive.length > blueAlive.length) winner = 'red'
  else if (blueAlive.length > redAlive.length) winner = 'blue'
  else if (totalHp.red > totalHp.blue) winner = 'red'
  else if (totalHp.blue > totalHp.red) winner = 'blue'
  else winner = 'draw'

  const average = (side: Side) => {
    const list = units.filter((u) => u.side === side)
    const avg = { attack: 0, evade: 0, agility: 0 }
    list.forEach((u) => {
      avg.attack += u.attack
      avg.evade += u.evade
      avg.agility += u.agility
    })
    if (list.length) {
      avg.attack = Math.round(avg.attack / list.length)
      avg.evade = Math.round(avg.evade / list.length)
      avg.agility = Math.round(avg.agility / list.length)
    }
    return avg
  }

  return {
    zone,
    units,
    events,
    hp,
    winner,
    survivors: { red: redAlive.length, blue: blueAlive.length },
    totalHp,
    avg: { red: average('red'), blue: average('blue') },
  }
}

/** 回放前 step 个事件后的血量，供动画使用。 */
export function hpAtStep(result: BattleResult, step: number): Record<string, number> {
  const hp: Record<string, number> = {}
  result.units.forEach((u) => { hp[u.uid] = u.maxHp })
  result.events.slice(0, step).forEach((e) => {
    if (e.type === 'hit' && e.targetHpAfter !== undefined) {
      hp[e.targetUid] = e.targetHpAfter
    }
  })
  return hp
}

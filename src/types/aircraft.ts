export type AircraftRole =
  | 'pioneer' // 先驱机
  | 'fighter' // 战斗机
  | 'interceptor' // 截击机
  | 'bomber' // 轰炸机
  | 'attack' // 攻击机
  | 'transport' // 运输机
  | 'airliner' // 客机
  | 'recon' // 侦察机
  | 'stealth' // 隐身战机

export type AircraftStatus = 'service' | 'retired' | 'prototype' | 'canceled'
export type Tier = 'A' | 'B' | 'C'

export interface Performance {
  /** 最大平飞速度 km/h */
  maxSpeedKmh: number
  /** 典型巡航速度 km/h */
  cruiseKmh?: number
  /** 转场航程 km */
  rangeKm: number
  /** 实用升限 m */
  ceilingM: number
  /** 爬升率 m/s */
  climbMs?: number
  /** 推重比（满油典型作战重量） */
  thrustToWeight?: number
}

export interface Powerplant {
  name: string
  count: number
  /** 单台加力推力 kN（喷气） */
  thrustKn?: number
  /** 单台功率 hp（活塞/涡桨） */
  powerHp?: number
}

export interface Armament {
  guns?: string
  /** 机炮口径 mm（无炮为 0） */
  gunCaliberMm?: number
  hardpoints?: number
  /** 武器载荷 kg（军用） */
  payloadKg?: number
  missiles?: string
}

export interface Weight {
  emptyKg: number
  maxTakeoffKg: number
}

export interface Crew {
  count: number
  roles?: string[]
}

export interface ImageRef {
  path: string
  caption?: string
  source: string
  license: string
  licenseUrl?: string
  author?: string
}

export interface Reference {
  label: string
  url: string
}

export interface Aircraft {
  id: string
  name: string
  nativeName?: string
  country: string
  /** 首飞年份 */
  year: number
  /** 退役年份 */
  endYear?: number
  role: AircraftRole
  status: AircraftStatus
  tier: Tier
  /** 产量 */
  built?: number
  performance: Performance
  powerplant: Powerplant
  armament: Armament
  weight: Weight
  crew: Crew
  dimensions: { spanM: number; lengthM: number; heightM: number }
  features: string[]
  image: ImageRef
  references: Reference[]
  description?: string
}

export interface AircraftScores {
  speed: number
  agility: number
  firepower: number
  range: number
}
